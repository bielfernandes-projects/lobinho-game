'use client'

import { useState, type Dispatch } from 'react'
import { VoteTimerPanel } from '@/components/vote-timer-panel'
import { readyTotems, silentTeens, type Action, type CadernetaState } from '@/lib/caderneta/state'

interface DayToolsProps {
  state: CadernetaState
  dispatch: Dispatch<Action>
}

const SMALL_BUTTON =
  'flex-1 px-3 py-2 rounded-lg text-xs font-bold bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-neutral-100 cursor-pointer transition-all'
const DANGER_BUTTON =
  'flex-1 px-3 py-2 rounded-lg text-xs font-bold bg-red-950/30 border border-red-900/50 text-red-300 hover:bg-red-900/40 cursor-pointer transition-all'

export function DayTools({ state, dispatch }: DayToolsProps) {
  // "Anoitecer" was tapped while a Teenage Werewolf had not said the word yet.
  const [askTeens, setAskTeens] = useState(false)
  const [punishedIds, setPunishedIds] = useState<string[]>([])
  const [confirmTotem, setConfirmTotem] = useState<string | null>(null)

  const silent = silentTeens(state)
  const spoke = state.players.filter((p) => p.alive && p.role === 'teen_wolf' && state.teenSpoke.includes(p.id))
  const punished = state.players.filter((p) => !p.alive && punishedIds.includes(p.id))
  const asking = askTeens && silent.length > 0

  function handleNight() {
    if (silent.length > 0) setAskTeens(true)
    else dispatch({ type: 'toNight' })
  }

  function punish(id: string) {
    setPunishedIds((ids) => [...ids, id])
    dispatch({ type: 'setAlive', id, alive: false })
  }

  return (
    <section className="space-y-4">
      <VoteTimerPanel title="Manhã" label="⏱️ Tempo da manhã" defaultMinutes={5} />

      {readyTotems(state).map((p) => (
        <div key={p.id} className="rounded-xl border border-neutral-800 bg-neutral-900/50 px-4 py-3 space-y-2">
          <p className="text-xs text-neutral-300">
            🐺 <b>{p.name}</b> (Lobo Totem) · sinal: <b>{p.note || 'não anotado'}</b>
          </p>
          {confirmTotem === p.id ? (
            <>
              <p className="text-[11px] text-amber-400">O dia acaba agora, sem eliminação. Vale só uma vez por partida.</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => dispatch({ type: 'totemSignal', id: p.id })} className={DANGER_BUTTON}>
                  Confirmar: anoitecer
                </button>
                <button type="button" onClick={() => setConfirmTotem(null)} className={SMALL_BUTTON}>
                  Voltar
                </button>
              </div>
            </>
          ) : (
            <button type="button" onClick={() => setConfirmTotem(p.id)} className={`w-full ${SMALL_BUTTON}`}>
              🌙 Fez o sinal: anoitecer agora
            </button>
          )}
        </div>
      ))}

      {silent.map((p) => (
        <div
          key={p.id}
          className={`rounded-xl border px-4 py-3 space-y-2 ${
            asking ? 'border-red-700 bg-red-950/20' : 'border-neutral-800 bg-neutral-900/50'
          }`}
        >
          <p className="text-xs text-neutral-300">
            🐺 <b>{p.name}</b> (Lobisomem Adolescente){' '}
            {asking ? 'falou "lobisomem" hoje? Se não falou, morre antes de a noite cair.' : 'precisa falar "lobisomem" hoje.'}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={() => dispatch({ type: 'toggleSpoke', id: p.id })} className={SMALL_BUTTON}>
              ✓ Já falou
            </button>
            {asking && (
              <button type="button" onClick={() => punish(p.id)} className={DANGER_BUTTON}>
                💀 Não falou: morre
              </button>
            )}
          </div>
        </div>
      ))}

      {spoke.map((p) => (
        <div key={p.id} className="flex items-center gap-2 px-4 text-xs text-neutral-500">
          <span className="flex-1">✓ {p.name} já falou &quot;lobisomem&quot; hoje</span>
          <button
            type="button"
            onClick={() => dispatch({ type: 'toggleSpoke', id: p.id })}
            className="py-1.5 underline cursor-pointer hover:text-neutral-300"
          >
            Desfazer
          </button>
        </div>
      ))}

      {punished.map((p) => (
        <p key={p.id} className="rounded-xl border border-red-800/60 bg-red-950/20 px-4 py-3 text-sm text-red-200">
          📣 Anuncie agora: <b>&quot;{p.name} morreu antes de a noite cair.&quot;</b>
        </p>
      ))}

      <button
        type="button"
        onClick={handleNight}
        disabled={asking}
        className="w-full py-3.5 rounded-2xl font-bold tracking-wider bg-primary hover:bg-primary-hover active:bg-primary-active text-white shadow-lg shadow-red-900/30 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
      >
        🌙 Anoitecer
      </button>
    </section>
  )
}
