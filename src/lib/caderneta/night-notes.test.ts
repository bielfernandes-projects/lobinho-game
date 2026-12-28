import { test } from 'node:test'
import assert from 'node:assert/strict'
import { powerKey, stepNotice, wolvesStepNotes } from './night-notes.ts'

const pl = (role: string, alive = true) => ({ id: role + alive, role, alive, tags: [] as string[] })

test('Lobo Alfa vivo lembra da regra da expansão; morto não', () => {
  assert.ok(wolvesStepNotes([pl('alpha_wolf'), pl('villager')], 2).some((n) => n.includes('depois que um Lobisomem')))
  assert.equal(wolvesStepNotes([pl('alpha_wolf', false), pl('werewolf')], 2).length, 0)
})

test('Lobo Mau vivo lembra dos 2 adjacentes; morto não', () => {
  assert.equal(wolvesStepNotes([pl('bad_wolf'), pl('villager')], 1).length, 1)
  assert.equal(wolvesStepNotes([pl('bad_wolf', false), pl('werewolf')], 1).length, 0)
})

test('Lobo Vegetariano só some das noites 2+ se houver outros lobos', () => {
  assert.equal(wolvesStepNotes([pl('fruit_brute'), pl('werewolf')], 1).length, 0)
  assert.equal(wolvesStepNotes([pl('fruit_brute'), pl('werewolf')], 2).length, 1)
  assert.equal(wolvesStepNotes([pl('fruit_brute'), pl('villager')], 2).length, 0)
})

test('Wolverine como último lobo não mata', () => {
  assert.equal(wolvesStepNotes([pl('wolverine'), pl('villager')], 2).length, 1)
  assert.equal(wolvesStepNotes([pl('wolverine'), pl('werewolf')], 2).length, 0)
})

const holder = (id: string, role: string, alive = true) => ({ id, name: id, role, alive, tags: [], note: '', strikes: 0 })

test('lembrete do Lobo Alfa some depois que ele usa a transformação', () => {
  const alpha = holder('Ana', 'alpha_wolf')
  assert.equal(wolvesStepNotes([alpha], 2, []).length, 1)
  assert.equal(wolvesStepNotes([alpha], 2, ['Ana']).length, 0)
  assert.equal(stepNotice({ players: [alpha], powerUsed: ['Ana'] }, 'wolves', [alpha]), null)
})

test('Bruxa só vira blefe depois de gastar as duas poções', () => {
  const w = holder('Ana', 'witch')
  const notice = (powerUsed: string[]) => stepNotice({ players: [w], powerUsed }, 'witch', [w])
  assert.equal(notice([]), null)
  assert.equal(notice([powerKey('Ana', 'life')]), null)
  assert.equal(notice([powerKey('Ana', 'life'), powerKey('Ana', 'death')])?.bluff, true)
})

test('Padre, Caçadora e P.I. viram blefe depois do uso único', () => {
  for (const role of ['priest', 'huntress', 'pi']) {
    const p = holder('Ana', role)
    assert.equal(stepNotice({ players: [p], powerUsed: [] }, role, [p]), null, role)
    assert.equal(stepNotice({ players: [p], powerUsed: ['Ana'] }, role, [p])?.bluff, true, role)
  }
})

test('papel morto vira blefe só quando todos os donos morreram', () => {
  const dead = holder('Ana', 'bodyguard', false)
  const other = holder('Bia', 'bodyguard')
  const state = { players: [dead, other], powerUsed: [] }
  assert.match(stepNotice(state, 'bodyguard', [dead])?.text ?? '', /Ana morreu: chame só para disfarçar/)
  assert.equal(stepNotice(state, 'bodyguard', [dead, other]), null)
  assert.match(stepNotice(state, 'bodyguard', [dead, { ...other, alive: false }])?.text ?? '', /Ana e Bia morreram/)
})

test('Vidente morta: acorda a Aprendiz viva; sem ela, é blefe', () => {
  const seer = holder('Ana', 'seer', false)
  const apprentice = holder('Bia', 'apprentice_seer')
  const n = stepNotice({ players: [seer, apprentice], powerUsed: [] }, 'seer', [seer])
  assert.equal(n?.bluff, false)
  assert.match(n?.text ?? '', /Acorde Bia/)
  const none = stepNotice({ players: [seer, { ...apprentice, alive: false }], powerUsed: [] }, 'seer', [seer])
  assert.equal(none?.bluff, true)
})
