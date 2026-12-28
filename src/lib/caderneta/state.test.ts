import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addName,
  aliveCounts,
  drawRoles,
  initialState,
  nextStepId,
  nightSteps,
  pendingBombers,
  pendingHunters,
  pickDrunkRole,
  reducer,
  readyTotems,
  sanitizeState,
  silentTeens,
  winnerOf,
  type CadernetaState,
} from './state.ts'
import { emptyCounts, rolesFromCounts } from '../scenario.ts'
import { NIGHT_ROLES } from '../night-steps.ts'

/** Builds a state already in `play` with the given roles (names P0, P1, ...). */
function played(roles: string[]): CadernetaState {
  let s = initialState()
  s = reducer(s, { type: 'setNames', names: roles.map((_, i) => `P${i}`) })
  s = reducer(s, { type: 'deal', roles, drunkHiddenRole: null })
  for (let i = 0; i < roles.length; i++) s = reducer(s, { type: 'nextDeal' })
  return s
}

const SIX = ['werewolf', 'seer', 'villager', 'villager', 'villager', 'villager']

test('drawRoles usa cada carta exatamente uma vez e é determinístico com rng fixo', () => {
  const counts = { ...emptyCounts(), werewolf: 1, seer: 1, villager: 4 }
  const seq = () => {
    let n = 0
    return () => ((n = (n * 7 + 3) % 11) / 11)
  }
  const a = drawRoles(counts, seq())
  const b = drawRoles(counts, seq())
  assert.deepEqual(a, b)
  assert.deepEqual([...a].sort(), [...rolesFromCounts(counts)].sort())
})

test('pickDrunkRole: sem bêbado é null, com bêbado vale a escolha do mestre', () => {
  assert.equal(pickDrunkRole(false, 'villager'), null)
  assert.equal(pickDrunkRole(true, 'seer'), 'seer')
})

test('addName: apara, rejeita vazio, duplicado, longo e excesso', () => {
  assert.deepEqual(addName([], '  Ana  '), { names: ['Ana'], error: null })
  assert.equal(addName(['Ana'], '   ').error, 'Digite um nome')
  assert.equal(addName(['Ana'], 'ana').error, 'Esse nome já está na lista')
  assert.match(addName([], 'x'.repeat(31)).error ?? '', /Máximo de 30/)
  const full = Array.from({ length: 77 }, (_, i) => `N${i}`)
  assert.match(addName(full, 'Extra').error ?? '', /Máximo de 77/)
})

test('fluxo setup -> deal -> play', () => {
  let s = initialState()
  s = reducer(s, { type: 'setNames', names: ['A', 'B', 'C', 'D', 'E', 'F'] })
  const wrong = reducer(s, { type: 'deal', roles: ['seer'], drunkHiddenRole: null })
  assert.equal(wrong.phase, 'setup')
  s = reducer(s, { type: 'deal', roles: SIX, drunkHiddenRole: null })
  assert.equal(s.phase, 'deal')
  assert.equal(s.players[0].role, 'werewolf')
  for (let i = 0; i < 5; i++) s = reducer(s, { type: 'nextDeal' })
  assert.equal(s.phase, 'deal')
  assert.equal(s.dealIndex, 5)
  s = reducer(s, { type: 'nextDeal' })
  assert.equal(s.phase, 'play')
  assert.equal(s.turn, 1)
  assert.equal(s.view, 'night')
})

test('cancel volta ao setup preservando os nomes', () => {
  const s = reducer(played(SIX), { type: 'cancel' })
  assert.equal(s.phase, 'setup')
  assert.equal(s.names.length, 6)
  assert.equal(s.players.length, 0)
})

test('toDay / toNight: noite seguinte soma turn e limpa passos', () => {
  let s = played(SIX)
  s = reducer(s, { type: 'toggleStep', step: 'seer' })
  assert.deepEqual(s.doneSteps, ['seer'])
  s = reducer(s, { type: 'toDay' })
  assert.equal(s.view, 'day')
  assert.equal(s.turn, 1)
  s = reducer(s, { type: 'toNight' })
  assert.equal(s.view, 'night')
  assert.equal(s.turn, 2)
  assert.deepEqual(s.doneSteps, [])
})

test('strikes ficam entre 0 e 3', () => {
  let s = played(SIX)
  for (let i = 0; i < 5; i++) s = reducer(s, { type: 'addStrike', id: 'p0' })
  assert.equal(s.players[0].strikes, 3)
  for (let i = 0; i < 5; i++) s = reducer(s, { type: 'removeStrike', id: 'p0' })
  assert.equal(s.players[0].strikes, 0)
})

test('setRole ignora papel inválido; toggleTag liga e desliga; nota é cortada', () => {
  let s = played(SIX)
  s = reducer(s, { type: 'setRole', id: 'p2', role: 'nao_existe' })
  assert.equal(s.players[2].role, 'villager')
  s = reducer(s, { type: 'setRole', id: 'p2', role: 'witch' })
  assert.equal(s.players[2].role, 'witch')
  s = reducer(s, { type: 'toggleTag', id: 'p1', tag: 'pox' })
  assert.deepEqual(s.players[1].tags, ['pox'])
  s = reducer(s, { type: 'toggleTag', id: 'p1', tag: 'pox' })
  assert.deepEqual(s.players[1].tags, [])
  s = reducer(s, { type: 'setNote', id: 'p1', note: 'x'.repeat(200) })
  assert.equal(s.players[1].note.length, 140)
})

test('passos da noite: noite 1 tem Maçom/Cupido e não tem Bruxa; noite 2 inverte', () => {
  const roles = ['mason', 'cupid', 'witch', 'werewolf', 'seer', 'villager']
  let s = played(roles)
  const ids1 = nightSteps(s).map((x) => x.id)
  assert.deepEqual(ids1, ['masons', 'cupid', 'wolves', 'seer'])
  s = reducer(reducer(s, { type: 'toDay' }), { type: 'toNight' })
  const ids2 = nightSteps(s).map((x) => x.id)
  assert.deepEqual(ids2, ['wolves', 'witch', 'seer'])
})

test('passo do Bêbado só aparece na 3ª noite', () => {
  let s = played(['drunk', 'werewolf', 'seer', 'villager', 'villager', 'villager'])
  for (let n = 1; n < 3; n++) s = reducer(reducer(s, { type: 'toDay' }), { type: 'toNight' })
  assert.equal(s.turn, 3)
  assert.equal(nightSteps(s)[0].id, 'drunk')
})

test('nextStepId segue a ordem e pula os feitos', () => {
  let s = played(['mason', 'cupid', 'witch', 'werewolf', 'seer', 'villager'])
  assert.equal(nextStepId(s), 'masons')
  s = reducer(s, { type: 'toggleStep', step: 'masons' })
  assert.equal(nextStepId(s), 'cupid')
  for (const step of ['cupid', 'wolves', 'seer']) s = reducer(s, { type: 'toggleStep', step })
  assert.equal(nextStepId(s), undefined)
})

test('aliveCounts separa lobos dos demais', () => {
  let s = played(['werewolf', 'werewolf', 'seer', 'villager', 'villager', 'villager'])
  assert.deepEqual(aliveCounts(s), { alive: 6, wolves: 2, others: 4 })
  s = reducer(s, { type: 'setAlive', id: 'p0', alive: false })
  assert.deepEqual(aliveCounts(s), { alive: 5, wolves: 1, others: 4 })
})

test('linchar mata e registra o linchamento; a noite seguinte e reviver limpam', () => {
  let s = played(['tanner', 'werewolf', 'villager', 'villager', 'villager', 'villager'])
  s = reducer(s, { type: 'toDay' })
  s = reducer(s, { type: 'lynch', id: 'p0' })
  assert.equal(s.players[0].alive, false)
  assert.equal(s.lastLynchId, 'p0')
  assert.equal(winnerOf(s), 'tanner_win')
  const revived = reducer(s, { type: 'setAlive', id: 'p0', alive: true })
  assert.equal(revived.lastLynchId, null)
  const night = reducer(s, { type: 'toNight' })
  assert.equal(night.lastLynchId, null)
  assert.notEqual(winnerOf(night), 'tanner_win')
})

test('matar o Curtidor sem linchar não dá vitória dele', () => {
  let s = played(['tanner', 'werewolf', 'villager', 'villager', 'villager', 'villager'])
  s = reducer(s, { type: 'setAlive', id: 'p0', alive: false })
  assert.equal(winnerOf(s), null)
})

test('winnerOf: Vila vence quando o último lobo morre; só conta em play/ended', () => {
  let s = played(SIX)
  assert.equal(winnerOf(s), null)
  s = reducer(s, { type: 'setAlive', id: 'p0', alive: false })
  assert.equal(winnerOf(s), 'villagers_win')
  assert.equal(winnerOf(reducer(s, { type: 'end' })), 'villagers_win')
  assert.equal(winnerOf({ ...s, phase: 'setup' }), null)
})

test('winnerOf: lobos vencem por paridade', () => {
  let s = played(SIX)
  for (const id of ['p2', 'p3', 'p4']) s = reducer(s, { type: 'setAlive', id, alive: false })
  // sobram: werewolf, seer, villager -> 1 lobo x 2 demais ainda segue
  assert.equal(winnerOf(s), null)
  s = reducer(s, { type: 'setAlive', id: 'p5', alive: false })
  // sobram: werewolf, seer -> 1 x 1
  assert.equal(winnerOf(s), 'wolves_win')
})

test('sanitizeState aceita estado salvo antes de existir lastLynchId', () => {
  const s = played(SIX)
  const legacy: Record<string, unknown> = JSON.parse(JSON.stringify(s))
  delete legacy.lastLynchId
  assert.equal(sanitizeState(legacy)?.lastLynchId, null)
})

test('sanitizeState: ida e volta por JSON e rejeição de lixo', () => {
  const s = played(SIX)
  assert.deepEqual(sanitizeState(JSON.parse(JSON.stringify(s))), s)
  assert.equal(sanitizeState(null), null)
  assert.equal(sanitizeState({ ...s, v: 2 }), null)
  assert.equal(sanitizeState({ ...s, phase: 'xyz' }), null)
  assert.equal(
    sanitizeState({ ...s, players: [{ ...s.players[0], role: 'nao_existe' }, ...s.players.slice(1)] }),
    null,
  )
  assert.equal(sanitizeState({ ...s, phase: 'deal', dealIndex: 99 }), null)
})

/** A game already in `play` with the given roles. */
function playing(roles: string[]) {
  const names = roles.map((_, i) => `J${i}`)
  let st = reducer(initialState(), { type: 'setNames', names })
  st = reducer(st, { type: 'deal', roles, drunkHiddenRole: null })
  for (let i = 0; i < names.length; i++) st = reducer(st, { type: 'nextDeal' })
  return st
}

test('Mad Bomber morto gera um aviso (o mestre elimina os vizinhos) até ser dispensado; reviver rearma', () => {
  let st = playing(['villager', 'villager', 'mad_bomber', 'villager', 'villager', 'villager'])
  assert.deepEqual(pendingBombers(st), [])
  st = reducer(st, { type: 'setAlive', id: 'p2', alive: false })
  assert.deepEqual(pendingBombers(st).map((p) => p.id), ['p2'])
  // o app NÃO elimina ninguém sozinho: só o mestre sabe quem está ao lado
  assert.equal(st.players.filter((p) => !p.alive).length, 1)
  st = reducer(st, { type: 'bombSkip', id: 'p2' })
  assert.deepEqual(pendingBombers(st), [])
  st = reducer(st, { type: 'setAlive', id: 'p2', alive: true })
  st = reducer(st, { type: 'setAlive', id: 'p2', alive: false })
  assert.equal(pendingBombers(st).length, 1)
})

test('Caçador de Vampiros: só avisa com vampiro vivo e não elimina ninguém sozinho', () => {
  let st = playing(['hunter', 'villager', 'vampire', 'villager', 'vampire', 'villager'])
  assert.deepEqual(pendingHunters(st), [])
  st = reducer(st, { type: 'setAlive', id: 'p0', alive: false })
  assert.deepEqual(pendingHunters(st).map((p) => p.id), ['p0'])
  assert.equal(st.players.filter((p) => !p.alive).length, 1)
  assert.deepEqual(pendingHunters(reducer(st, { type: 'hunterSkip', id: 'p0' })), [])
  // sem vampiro vivo não há aviso
  const noVamps = reducer(reducer(st, { type: 'setAlive', id: 'p2', alive: false }), { type: 'setAlive', id: 'p4', alive: false })
  assert.deepEqual(pendingHunters(noVamps), [])
})

// ---- Amaldiçoado ----

const CURSED = ['werewolf', 'cursed', 'seer', 'villager', 'villager', 'villager']
const hasCursedStep = (s: CadernetaState) => nightSteps(s).some((x) => x.id === 'cursed')

test('Amaldiçoado acorda toda noite, depois dos lobos e antes da Vidente', () => {
  let s = played(CURSED)
  for (let turn = 1; turn <= 4; turn++) {
    const ids = nightSteps(s).map((x) => x.id)
    assert.deepEqual(ids, ['wolves', 'cursed', 'seer'], `noite ${turn}`)
    s = reducer(reducer(s, { type: 'toDay' }), { type: 'toNight' })
  }
  assert.equal(hasCursedStep(played(SIX)), false)
})

test('Amaldiçoado que virou lobo conta como lobo e continua acordando no passo dele', () => {
  let s = played(CURSED)
  s = reducer(s, { type: 'setRole', id: 'p1', role: 'werewolf' })
  assert.deepEqual(s.cursedConverted, ['p1'])
  assert.equal(aliveCounts(s).wolves, 2)
  s = reducer(reducer(s, { type: 'toDay' }), { type: 'toNight' })
  assert.ok(hasCursedStep(s))
  // Morto, o passo continua (blefe), como os outros papéis.
  assert.ok(hasCursedStep(reducer(s, { type: 'setAlive', id: 'p1', alive: false })))
})

test('desfazer a conversão, ou trocar para um papel que não é lobo, limpa o registro', () => {
  const converted = reducer(played(CURSED), { type: 'setRole', id: 'p1', role: 'werewolf' })
  const undone = reducer(converted, { type: 'setRole', id: 'p1', role: 'cursed' })
  assert.deepEqual(undone.cursedConverted, [])
  assert.ok(hasCursedStep(undone))
  const villager = reducer(converted, { type: 'setRole', id: 'p1', role: 'villager' })
  assert.equal(hasCursedStep(villager), false)
  // Quem nunca foi Amaldiçoado não entra no registro.
  assert.deepEqual(reducer(played(CURSED), { type: 'setRole', id: 'p3', role: 'werewolf' }).cursedConverted, [])
})

test('sanitizeState preserva a conversão e aceita partidas salvas antes dela', () => {
  const s = reducer(played(CURSED), { type: 'setRole', id: 'p1', role: 'werewolf' })
  assert.deepEqual(sanitizeState(JSON.parse(JSON.stringify(s)))?.cursedConverted, ['p1'])
  const old = JSON.parse(JSON.stringify(s))
  delete old.cursedConverted
  assert.deepEqual(sanitizeState(old)?.cursedConverted, [])
  assert.equal(sanitizeState({ ...s, cursedConverted: [1] }), null)
})

test('o jogo online não busca o Amaldiçoado como papel noturno', () => {
  assert.equal(NIGHT_ROLES.includes('cursed'), false)
  assert.ok(NIGHT_ROLES.includes('seer'))
})

// ---- Lobisomem Adolescente e Lobo Totem ----

const day = (s: CadernetaState) => reducer(s, { type: 'toDay' })
const night = (s: CadernetaState) => reducer(s, { type: 'toNight' })

test('Adolescente fica pendente todo dia até falar; morto ou à noite, não', () => {
  const s = day(played(['teen_wolf', 'seer', 'villager', 'villager', 'villager', 'villager']))
  assert.deepEqual(silentTeens(s).map((p) => p.id), ['p0'])
  const spoke = reducer(s, { type: 'toggleSpoke', id: 'p0' })
  assert.equal(silentTeens(spoke).length, 0)
  assert.equal(silentTeens(reducer(spoke, { type: 'toggleSpoke', id: 'p0' })).length, 1)
  assert.equal(silentTeens(night(spoke)).length, 0)
  assert.equal(silentTeens(day(night(spoke))).length, 1)
  assert.equal(silentTeens(reducer(s, { type: 'setAlive', id: 'p0', alive: false })).length, 0)
})

const TOTEM = ['totem_wolf', 'teen_wolf', 'seer', 'villager', 'villager', 'villager']

test('Totem acorda com os lobos e tem passo próprio só na 1ª noite', () => {
  const s = played(TOTEM)
  assert.deepEqual(nightSteps(s).map((x) => x.id), ['wolves', 'totem_wolf', 'seer'])
  assert.deepEqual(nightSteps(night(day(s))).map((x) => x.id), ['wolves', 'seer'])
  assert.equal(aliveCounts(s).wolves, 2)
})

test('sinal do Totem: anoitece na hora, ninguém morre e vale uma vez por partida', () => {
  const s = day(played(TOTEM))
  const after = reducer(s, { type: 'totemSignal', id: 'p0' })
  assert.equal(after.view, 'night')
  assert.equal(after.turn, 2)
  assert.ok(after.players.every((p) => p.alive))
  const day2 = day(after)
  assert.equal(readyTotems(day2).length, 0)
  assert.equal(reducer(day2, { type: 'totemSignal', id: 'p0' }), day2)
})

test('Totem não pode sinalizar à noite, morto ou depois do linchamento', () => {
  const s = played(TOTEM)
  assert.equal(reducer(s, { type: 'totemSignal', id: 'p0' }), s)
  assert.equal(readyTotems(reducer(day(s), { type: 'setAlive', id: 'p0', alive: false })).length, 0)
  const lynched = reducer(day(s), { type: 'lynch', id: 'p3' })
  assert.equal(reducer(lynched, { type: 'totemSignal', id: 'p0' }), lynched)
})

test('sanitizeState preserva Adolescente/Totem e aceita partidas antigas', () => {
  const s = reducer(reducer(day(played(TOTEM)), { type: 'totemSignal', id: 'p0' }), { type: 'toggleSpoke', id: 'p1' })
  const json = JSON.parse(JSON.stringify(s))
  assert.deepEqual(sanitizeState(json), s)
  delete json.teenSpoke
  delete json.powerUsed
  assert.deepEqual(sanitizeState(json)?.powerUsed, [])
  assert.equal(sanitizeState({ ...s, powerUsed: 'p0' }), null)
})

test('P.I. é da vila, acorda toda noite e o uso único fica registrado (com desfazer)', () => {
  const s = played(['werewolf', 'pi', 'seer', 'villager', 'villager', 'villager'])
  assert.deepEqual(nightSteps(s).map((x) => x.id), ['wolves', 'seer', 'pi'])
  assert.equal(aliveCounts(s).wolves, 1)
  const used = reducer(s, { type: 'togglePower', key: 'p1' })
  const later = night(day(used))
  assert.deepEqual(later.powerUsed, ['p1'])
  assert.ok(nightSteps(later).some((x) => x.id === 'pi'))
  assert.deepEqual(reducer(later, { type: 'togglePower', key: 'p1' }).powerUsed, [])
})
