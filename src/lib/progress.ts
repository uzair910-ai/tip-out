// Saves the pupil's game progress on this device only (IndexedDB).
// Nothing is sent to a server.
import { get, set } from 'idb-keyval'
import { useCallback, useEffect, useState } from 'react'
import { STOPS } from '../content/words'

export type SkinTone = 0 | 1 | 2 | 3
export type HeadStyle = 'tudung' | 'songkok' | 'cap' | 'hair' | 'plain'
export type Buddy = 'none' | 'hornbill' | 'cat' | 'turtle' | 'tapir'

export interface AvatarLook {
  skin: SkinTone
  head: HeadStyle
  colour: number // index into AVATAR_COLOURS
  buddy: Buddy
}

export interface Progress {
  name: string
  avatar: AvatarLook
  coins: number
  streakDays: number
  lastPlayed: string | null // yyyy-mm-dd
  /** Wind in the tank for the current stop, 0–100 */
  wind: number
  /** Index of the stop being worked on now (0 = Kampung) */
  currentStop: number
  /** Stars earned at each stop (0 = not finished) */
  stars: number[]
  quest: { label: string; done: number; total: number }
}

// Starter values match the approved design so the home screen looks
// complete before any real play. Phase 3 replaces them with real play data.
export const DEFAULT_PROGRESS: Progress = {
  name: 'Uzair',
  avatar: { skin: 1, head: 'tudung', colour: 0, buddy: 'none' },
  coins: 240,
  streakDays: 6,
  lastPlayed: null,
  wind: 78,
  currentStop: 2,
  stars: [3, 2, 0, 0, 0].slice(0, STOPS.length),
  quest: { label: 'Say 5 sound twins without a slip', done: 3, total: 5 },
}

const KEY = 'tipout.progress.v1'

/** React hook: gives the saved progress and a function to change it. */
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(DEFAULT_PROGRESS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true
    get<Progress>(KEY)
      .then((saved) => {
        if (alive && saved) setProgress({ ...DEFAULT_PROGRESS, ...saved })
      })
      .catch(() => { /* storage blocked (e.g. private mode): keep defaults */ })
      .finally(() => alive && setLoaded(true))
    return () => { alive = false }
  }, [])

  const update = useCallback((change: Partial<Progress>) => {
    setProgress((old) => {
      const next = { ...old, ...change }
      set(KEY, next).catch(() => {})
      return next
    })
  }, [])

  return { progress, loaded, update }
}

/** Pilot rank shown under the name. */
export function levelNumber(p: Progress): number {
  const starTotal = p.stars.reduce((a, b) => a + b, 0)
  return 1 + starTotal + Math.floor(p.coins / 200)
}
