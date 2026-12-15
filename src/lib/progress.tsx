// The pupil's game progress, saved on this device only (IndexedDB).
// One shared copy for the whole app (ProgressProvider), so screens never
// overwrite each other. Nothing is sent to a server.
import { get, set } from 'idb-keyval'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { BADGES, STOP_UNLOCKS } from '../content/rewards'
import { STOPS } from '../content/words'
import { progressKey, useSchool } from './school'

export type SkinTone = 0 | 1 | 2 | 3
export type HeadStyle = 'tudung' | 'songkok' | 'cap' | 'hair' | 'plain'
export type Buddy = 'none' | 'hornbill' | 'cat' | 'turtle' | 'tapir'

export interface AvatarLook {
  skin: SkinTone
  head: HeadStyle
  colour: number // index into AVATAR_COLOURS
  buddy: Buddy
  cape: boolean
}

export interface Progress {
  name: string
  avatar: AvatarLook
  kiteSkin: string
  /** Shop items and kite skins this pupil owns */
  owned: string[]
  badges: string[]
  coins: number
  streakDays: number
  lastPlayed: string | null // yyyy-mm-dd
  /** Wind in the tank for the current stop, 0–100 */
  wind: number
  /** Index of the stop being worked on now (0 = Kampung). Equals STOPS.length when the journey is finished. */
  currentStop: number
  /** Stars earned at each stop (0 = not finished) */
  stars: number[]
  bestCombo: number
  totalCorrect: number
  friendJudged: number
  wordOfDay: { date: string; count: number; rewarded: boolean }
  quest: { label: string; done: number; total: number }
}

export const today = () => new Date().toLocaleDateString('en-CA') // yyyy-mm-dd, local time

// Starter values match the approved design so the app looks complete for
// a demo. "Start fresh" on the Me screen sets a real pupil back to zero.
export const DEMO_PROGRESS: Progress = {
  name: 'Uzair',
  avatar: { skin: 2, head: 'tudung', colour: 1, buddy: 'hornbill', cape: false },
  kiteSkin: 'merah',
  owned: ['merah', 'kucing', 'merak'],
  badges: ['first-flight', 'combo-5', 'stop-1', 'stop-2', 'three-stars', 'streak-3'],
  coins: 240,
  streakDays: 6,
  lastPlayed: null,
  wind: 78,
  currentStop: 2,
  stars: [3, 2, 0, 0, 0],
  bestCombo: 6,
  totalCorrect: 42,
  friendJudged: 0,
  wordOfDay: { date: '', count: 0, rewarded: false },
  quest: { label: 'Say 5 sound twins without a slip', done: 3, total: 5 },
}

export const FRESH_PROGRESS: Progress = {
  ...DEMO_PROGRESS,
  name: 'Wau Pilot',
  avatar: { skin: 2, head: 'plain', colour: 0, buddy: 'none', cape: false },
  owned: ['merah'],
  badges: [],
  coins: 0,
  streakDays: 0,
  wind: 0,
  currentStop: 0,
  stars: STOPS.map(() => 0),
  bestCombo: 0,
  totalCorrect: 0,
  quest: { label: 'Say 5 words right today', done: 0, total: 5 },
}

/** Badges earned by this progress that are not yet in its list. */
function newBadges(p: Progress): string[] {
  const earned = new Set(p.badges)
  const rules: Record<string, boolean> = {
    'first-flight': p.totalCorrect >= 1,
    'combo-5': p.bestCombo >= 5,
    'combo-10': p.bestCombo >= 10,
    'three-stars': p.stars.some((s) => s >= 3),
    'streak-3': p.streakDays >= 3,
    'streak-7': p.streakDays >= 7,
    'word-of-day': p.wordOfDay.rewarded,
    'team-player': p.friendJudged >= 5,
    hundred: p.totalCorrect >= 100,
  }
  STOPS.forEach((_, i) => { rules[`stop-${i + 1}`] = p.currentStop > i })
  return BADGES.map((b) => b.id).filter((id) => rules[id] && !earned.has(id))
}

/** Updates the day streak when the pupil plays today. */
export function withStreak(p: Progress): Partial<Progress> {
  const t = today()
  if (p.lastPlayed === t) return {}
  const y = new Date()
  y.setDate(y.getDate() - 1)
  const yesterday = y.toLocaleDateString('en-CA')
  // The demo has no date yet, so its streak simply carries on.
  const continues = p.lastPlayed === yesterday || p.lastPlayed === null
  return { lastPlayed: t, streakDays: continues ? p.streakDays + 1 : 1 }
}

/** Moves the pupil to the next stop when the wind tank is full. */
export function completeStop(p: Progress, stars: number): Partial<Progress> {
  const stop = p.currentStop
  const newStars = [...p.stars]
  newStars[stop] = Math.max(newStars[stop] ?? 0, stars)
  const skin = STOP_UNLOCKS[stop]
  return {
    stars: newStars,
    currentStop: Math.min(stop + 1, STOPS.length),
    wind: 0,
    owned: skin && !p.owned.includes(skin) ? [...p.owned, skin] : p.owned,
  }
}

type Change = Partial<Progress> | ((old: Progress) => Partial<Progress>)

interface Store {
  progress: Progress
  update: (change: Change) => void
  reset: (to: Progress) => void
}

const ProgressContext = createContext<Store | null>(null)

/** Progress for whoever is playing on this device (a pupil, or the demo guest). */
export function ProgressProvider({ children }: { children: ReactNode }) {
  const { school } = useSchool()
  const activeId = school.activePupilId
  const pupil = school.pupils.find((p) => p.id === activeId)
  // key: start fresh state whenever a different pupil starts playing
  return (
    <PupilProgress key={progressKey(activeId)} storageKey={progressKey(activeId)} pupilName={pupil?.name}>
      {children}
    </PupilProgress>
  )
}

function PupilProgress({ children, storageKey: KEY, pupilName }: { children: ReactNode; storageKey: string; pupilName?: string }) {
  const [progress, setProgress] = useState<Progress | null>(null)

  useEffect(() => {
    // A real pupil starts fresh; the guest starts with the demo data.
    const start = pupilName ? { ...FRESH_PROGRESS, name: pupilName } : DEMO_PROGRESS
    get<Progress>(KEY)
      .then((saved) => setProgress(saved ? { ...start, ...saved, ...(pupilName ? { name: pupilName } : {}) } : start))
      .catch(() => setProgress(start)) // storage blocked (e.g. private mode)
  }, [KEY, pupilName])

  const update = useCallback((change: Change) => {
    setProgress((old) => {
      if (!old) return old
      const next = { ...old, ...(typeof change === 'function' ? change(old) : change) }
      const earned = newBadges(next)
      if (earned.length) next.badges = [...next.badges, ...earned]
      set(KEY, next).catch(() => {})
      return next
    })
  }, [KEY])

  const reset = useCallback((to: Progress) => {
    setProgress(to)
    set(KEY, to).catch(() => {})
  }, [KEY])

  if (!progress) return null // wait for saved progress before showing anything
  return <ProgressContext.Provider value={{ progress, update, reset }}>{children}</ProgressContext.Provider>
}

export function useProgress(): Store {
  const store = useContext(ProgressContext)
  if (!store) throw new Error('useProgress must be used inside ProgressProvider')
  return store
}

/** Pilot level shown under the name. */
export function levelNumber(p: Progress): number {
  const starTotal = p.stars.reduce((a, b) => a + b, 0)
  return 1 + starTotal + Math.floor(p.totalCorrect / 40)
}
