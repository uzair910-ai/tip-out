// Records every practice attempt on this device (IndexedDB) for the
// teacher dashboard. Only text is saved: never audio or video.
import { get, update } from 'idb-keyval'

export type AttemptResult = 'correct' | 'error' | 'unclear' | 'friend-correct' | 'friend-retry' | 'skipped'

export interface Attempt {
  /** Pupil id ('guest' for the demo) and first name */
  pupilId: string
  pupil: string
  level: number
  word: string
  result: AttemptResult
  /** What the speech check heard (text only), e.g. "tree" */
  heard?: string
  /** Which try this was on the word: 1, 2 or 3 */
  tryNumber: number
  date: string // ISO date and time
}

const KEY = 'tipout.attempts.v1'

export async function recordAttempt(a: Omit<Attempt, 'date'>): Promise<void> {
  const entry: Attempt = { ...a, date: new Date().toISOString() }
  try {
    await update<Attempt[]>(KEY, (old) => [...(old ?? []), entry])
  } catch {
    /* storage blocked: practice still works, it just isn't saved */
  }
}

export async function allAttempts(): Promise<Attempt[]> {
  try {
    return (await get<Attempt[]>(KEY)) ?? []
  } catch {
    return []
  }
}
