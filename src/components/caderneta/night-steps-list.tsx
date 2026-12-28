'use client'

import { useState, type Dispatch } from 'react'
import { DRUNK_ROLE_OPTIONS, roleName } from '@/lib/cards'
import { RoleInfoButton } from '@/components/role-info-button'
import { ONE_SHOTS, powerKey, stepNotice, wolvesStepNotes } from '@/lib/caderneta/night-notes'
import { NOTE_MAX, nextStepId, nightSteps, type Action, type CadernetaState, type Tag } from '@/lib/caderneta/state'

interface NightStepsListProps {
  state: CadernetaState
  dispatch: Dispatch<Action>
}

// First-night steps where a role links players. The master taps who was chosen and the app
// reuses the existing tag (the soulmate tag feeds the win check).
// ponytail: Dire Wolf and Virginia Wolf share the 'companion' tag; both in one game show the same picks.
// `max: null` = no cap (the cult grows every night); `skipRole` = the chooser is not pickable.
const CONNECTIONS: Record<string, { tag: Tag; max: number | null; hint: string; skipRole?: string }> = {
  cupid: { tag: 'soulmate', max: 2, hint: 'Anote os 2 apaixonados que o Cupido escolheu:' },
  hoodlum: { tag: 'hoodlum', max: 2, hint: 'Anote os 2 alvos que o Bandido escolheu:', skipRole: 'hoodlum' },
  vampires: {
    tag: 'marked',
    max: 1,
    hint: 'Anote o alvo dos vampiros (se for indicado de dia, morre na hora):',
    skipRole: 'vampire',
  },
  doppelganger: { tag: 'doppel', max: 1, hint: 'Anote o alvo que o Doppelgänger escolheu:', skipRole: 'doppelganger' },
  cult_leader: {
    tag: 'cult',
    max: null,
    hint: 'Anote quem já entrou no culto (o culto vence quando todos os vivos estiverem nele):',
    skipRole: 'cult_leader',
  },
  dire_wolf: { tag: 'companion', max: 1, hint: 'Anote o companheiro que o Lobo Aproveitador escolheu:' },
  virginia_wolf: { tag: 'companion', max: 1, hint: 'Anote o par que a Virginia Wolf escolheu:' },
}

// One-line reminders of what the master must answer or resolve when the role wakes.
const STEP_HINTS: Record<string, string> = {
  mystic_seer: 'Mostre o papel exato do alvo (a Vidente comum só diz vila ou lobo).',
  revealer: 'Se apontar um lobo, ele é eliminado; se errar, o Revelador é eliminado. Use "Matar" na lista.',
  mentalist: 'Diga só se os dois jogadores apontados são do mesmo time ou não.',
  cursed: 'Acorde-o toda noite, mesmo depois de virar lobo, e informe por sinal o time dele agora. Se os lobos o atacaram esta noite (e ninguém o salvou), ele não morre: vira Lobisomem. Só o ataque dos lobos converte; linchado ou morto de outro jeito, ele morre.',
  totem_wolf: 'Combine um sinal discreto com ele. Uma vez por partida, de dia e antes da contagem final dos votos, o sinal encerra o dia na hora, sem eliminação.',
  pi: 'Uma noite por partida (pode deixar para depois). Ele aponta um jogador e você sinaliza SIM se houver pelo menos um lobisomem entre o apontado e os vizinhos imediatos da esquerda e da direita, ou NÃO. Não diga quem nem quantos. O app não sabe como vocês estão sentados: confira na mesa. O Licano conta como NÃO.',
  huntress: 'Uma vez por jogo. Ela só pode atirar a partir da 2ª noite (por isso não acorda na 1ª).',
}

export function NightStepsList({ state, dispatch }: NightStepsListProps) {
  const [confirming, setConfirming] = useState(false)
  const [drunkChoice, setDrunkChoice] = useState<string | null>(null)
  const steps = nightSteps(state)
  const next = nextStepId(state)
  const pending = steps.filter((s) => !state.doneSteps.includes(s.id)).length

  function handleDawn() {
    if (pending > 0 && !confirming) {
      setConfirming(true)
      return
    }
    setConfirming(false)
    dispatch({ type: 'toDay' })
  }

  function revealDrunk() {
    const hidden = drunkChoice ?? state.drunkHiddenRole
    if (!hidden) return
    for (const p of state.players) {
      if (p.role === 'drunk') dispatch({ type: 'setRole', id: p.id, role: hidden })
    }
    dispatch({ type: 'toggleStep', step: 'drunk' })
  }

  return (
    <section className="space-y-3">
      <h2 className="text-neutral-400 text-xs uppercase tracking-widest">Ordem para acordar</h2>
      {steps.length === 0 ? (
        <p className="text-neutral-600 text-sm text-center py-3">Ninguém acorda nesta noite.</p>
      ) : (
        <ol className="space-y-2">
          {steps.map((step) => {
            const done = state.doneSteps.includes(step.id)
            const holders = state.players.filter(
              (p) => step.roles.includes(p.role) || (step.id === 'cursed' && state.cursedConverted.includes(p.id)),
            )
            const isNext = step.id === next
            const notice = stepNotice(state, step.id, holders)
            const oneShot = ONE_SHOTS[step.id]
            const wielders = oneShot ? holders.filter((p) => p.alive && p.role === oneShot.role) : []
            return (
              <li
                key={step.id}
                className={`rounded-xl border px-4 py-3 space-y-2 ${
                  isNext
                    ? 'border-red-700 bg-red-950/20 animate-pulse'
                    : 'border-neutral-800 bg-neutral-900/50'
                } ${done ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex-1 text-sm font-medium ${
                      done ? 'line-through text-neutral-500' : 'text-neutral-200'
                    }`}
                  >
                    {step.label}
                  </span>
                  <RoleInfoButton id={step.styleRole} />
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'toggleStep', step: step.id })}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 border border-neutral-800 text-green-400 hover:bg-green-900/30 cursor-pointer transition-all"
                  >
                    {done ? '↺ Desfazer' : '✓ Feito'}
                  </button>
                </div>
                <p className="text-[11px] text-neutral-500">
                  {holders.map((p) => (p.alive ? p.name : `${p.name} †`)).join(', ')}
                </p>
                {notice && (
                  <p className={`text-xs font-bold ${notice.bluff ? 'text-neutral-400' : 'text-blue-300'}`}>{notice.text}</p>
                )}
                {STEP_HINTS[step.id] && !notice?.bluff && <p className="text-[11px] text-amber-400">💡 {STEP_HINTS[step.id]}</p>}
                {step.id === 'totem_wolf' &&
                  holders.map((p) => (
                    <input
                      key={p.id}
                      type="text"
                      value={p.note}
                      maxLength={NOTE_MAX}
                      onChange={(e) => dispatch({ type: 'setNote', id: p.id, note: e.target.value })}
                      aria-label={`Sinal combinado com ${p.name}`}
                      placeholder="Sinal combinado (ex.: coçar a orelha)"
                      className="w-full px-3 py-2 rounded-lg text-xs bg-neutral-900 border border-neutral-800 text-neutral-300 placeholder-neutral-600 focus:outline-none focus:border-red-800"
                    />
                  ))}
                {oneShot && wielders.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] text-neutral-500">Aceso = ainda tem. Toque quando usar (ou para desfazer).</p>
                    {wielders.map((p) => (
                      <div key={p.id} className="flex items-center gap-2">
                        {wielders.length > 1 && <span className="text-[11px] text-neutral-400">{p.name}</span>}
                        {oneShot.powers.map((power) => {
                          const key = powerKey(p.id, power.id)
                          const available = !state.powerUsed.includes(key)
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => dispatch({ type: 'togglePower', key })}
                              aria-pressed={available}
                              className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                                available
                                  ? 'bg-emerald-950/40 border-emerald-700 text-emerald-300'
                                  : 'bg-neutral-950 border-neutral-800 text-neutral-600 line-through'
                              }`}
                            >
                              {power.label}
                            </button>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                )}
                {step.id === 'cursed' &&
                  holders
                    .filter((p) => p.alive)
                    .map((p) => {
                      const turned = state.cursedConverted.includes(p.id)
                      return (
                        <div key={p.id} className="space-y-1.5">
                          <p className={`text-xs font-bold ${turned ? 'text-red-400' : 'text-blue-300'}`}>
                            {turned
                              ? `🐺 Informe a ${p.name}: VOCÊ É LOBO (passa a acordar com os lobos)`
                              : `🏘️ Informe a ${p.name}: VOCÊ AINDA É DA VILA`}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              dispatch({ type: 'setRole', id: p.id, role: turned ? 'cursed' : 'werewolf' })
                            }
                            className="w-full px-3 py-2 rounded-lg text-xs font-bold bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-neutral-100 cursor-pointer transition-all"
                          >
                            {turned ? '↺ Desfazer: ainda é da vila' : '🐺 Foi atacado: virou lobo'}
                          </button>
                        </div>
                      )
                    })}
                {step.id === 'wolves' &&
                  wolvesStepNotes(state.players, state.turn, state.powerUsed).map((note) => (
                    <p key={note} className="text-[11px] text-amber-400">{note}</p>
                  ))}
                {CONNECTIONS[step.id] && (() => {
                  const { tag, max, hint, skipRole } = CONNECTIONS[step.id]
                  const options = state.players.filter((p) => p.role !== skipRole)
                  const picked = options.filter((p) => p.tags.includes(tag)).length
                  const total = max ?? options.filter((p) => p.alive).length
                  return (
                    <div className="space-y-1.5">
                      <p className="text-[11px] text-amber-400">
                        💡 {hint} ({picked}/{total})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {options.map((p) => {
                          const on = p.tags.includes(tag)
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => dispatch({ type: 'toggleTag', id: p.id, tag })}
                              disabled={!on && max !== null && picked >= max}
                              aria-pressed={on}
                              className={`px-2.5 py-1 rounded-full border text-[11px] cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
                                on
                                  ? 'bg-red-900/30 border-red-800/60 text-red-300'
                                  : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                              }`}
                            >
                              {p.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })()}
                {step.id === 'drunk' && state.drunkHiddenRole && (
                  <div className="flex items-center gap-2">
                    <label className="flex-1 text-[11px] text-amber-500 space-y-1">
                      Novo papel
                      <select
                        value={drunkChoice ?? state.drunkHiddenRole}
                        onChange={(e) => setDrunkChoice(e.target.value)}
                        className="block w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1.5 text-xs text-neutral-300"
                      >
                        {DRUNK_ROLE_OPTIONS.map((c) => (
                          <option key={c.id} value={c.id}>{roleName(c.id)}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={revealDrunk}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-950/30 border border-amber-900/50 text-amber-400 cursor-pointer"
                    >
                      Revelar e trocar papel
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      )}

      <button
        type="button"
        onClick={handleDawn}
        className="w-full py-3.5 rounded-2xl font-bold tracking-wider bg-primary hover:bg-primary-hover active:bg-primary-active text-white shadow-lg shadow-red-900/30 cursor-pointer transition-all"
      >
        {confirming ? `Faltam ${pending} passo(s). Amanhecer mesmo?` : '☀️ Amanhecer'}
      </button>
    </section>
  )
}
