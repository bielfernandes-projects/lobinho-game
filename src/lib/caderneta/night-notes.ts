// What the master must know tonight that the cards (ⓘ) cannot tell. Card rules are not repeated here.
// Pure: run directly by `node --test`.
import type { CadernetaPlayer, CadernetaState } from './state.ts'
import { WOLF_TEAM_ROLES, type WinnerPlayer } from './winner.ts'

export function wolvesStepNotes(players: readonly WinnerPlayer[], turn: number): string[] {
  const alive = players.filter((p) => p.alive)
  const has = (role: string) => alive.some((p) => p.role === role)
  const wolfTeamAlive = alive.filter((p) => WOLF_TEAM_ROLES.includes(p.role))
  const notes: string[] = []

  if (has('fruit_brute') && turn > 1) {
    const others = wolfTeamAlive.some((p) => p.role !== 'fruit_brute')
    if (others) notes.push('🍎 Lobo Vegetariano não acorda esta noite.')
  }
  if (wolfTeamAlive.length === 1 && wolfTeamAlive[0].role === 'wolverine') {
    notes.push('🐾 Wolverine está sozinho: não elimina ninguém.')
  }
  return notes
}

/** Once-per-game powers the master switches off on the step when they are spent. */
interface OneShot {
  role: string
  /** `id` tells apart the powers of a role that has more than one (the Witch's potions). */
  powers: { id: string; label: string }[]
}

export const ONE_SHOTS: Record<string, OneShot> = {
  priest: { role: 'priest', powers: [{ id: '', label: '🙏 Bênção' }] },
  wolves: { role: 'alpha_wolf', powers: [{ id: '', label: '🐺 Transformação do Alfa' }] },
  witch: { role: 'witch', powers: [{ id: 'life', label: '❤️ Vida' }, { id: 'death', label: '💀 Morte' }] },
  pi: { role: 'pi', powers: [{ id: '', label: '🕵️ Investigação' }] },
  huntress: { role: 'huntress', powers: [{ id: '', label: '🏹 Tiro' }] },
}

/** Entry of `powerUsed` for one power of one player. */
export const powerKey = (playerId: string, powerId: string) => (powerId ? `${playerId}:${powerId}` : playerId)

export interface StepNotice {
  /** nobody can act in this step: the master calls it only so the table does not notice */
  bluff: boolean
  text: string
}

const BLUFF = '🚫 Chame só para disfarçar'

const list = (players: readonly CadernetaPlayer[]) =>
  new Intl.ListFormat('pt-BR').format(players.map((p) => p.name))

/** Who really wakes in this step when it is not simply its living holders, or null. */
export function stepNotice(
  state: Pick<CadernetaState, 'players' | 'powerUsed'>,
  stepId: string,
  holders: readonly CadernetaPlayer[],
): StepNotice | null {
  if (holders.length === 0) return null
  const alive = holders.filter((p) => p.alive)

  if (alive.length === 0) {
    const apprentices = stepId === 'seer' ? state.players.filter((p) => p.alive && p.role === 'apprentice_seer') : []
    if (apprentices.length > 0) {
      return { bluff: false, text: `👉 Acorde ${list(apprentices)} (Vidente Aprendiz)` }
    }
    return { bluff: true, text: BLUFF }
  }

  // The wolves wake anyway: the Alpha's spent power never turns their step into a bluff.
  const oneShot = stepId === 'wolves' ? undefined : ONE_SHOTS[stepId]
  const spent = (p: CadernetaPlayer) => oneShot!.powers.every((w) => state.powerUsed.includes(powerKey(p.id, w.id)))
  if (oneShot && alive.every(spent)) {
    return { bluff: true, text: BLUFF }
  }
  return null
}
