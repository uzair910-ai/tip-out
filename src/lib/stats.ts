// Numbers for the teacher dashboard, projector view and report.
// All of them are worked out on this device from the saved results.
import { get } from 'idb-keyval'
import type { Attempt, AttemptResult } from './attempts'
import type { Progress } from './progress'
import { latestTest, progressKey, type Pupil, type TestResultKind, type TestRun } from './school'

/** Below this share right, a pupil is listed as needing help. */
export const HELP_THRESHOLD = 0.5
/** Practice counts for "needs help" only after this many tries. */
const MIN_PRACTICE_FOR_HELP = 5

const RIGHT = new Set<AttemptResult | TestResultKind>(['correct', 'friend-correct', 'teacher-correct'])
export const isRight = (r: AttemptResult | TestResultKind) => RIGHT.has(r)

export function testScore(run?: TestRun): number | null {
  if (!run || run.results.length === 0) return null
  return run.results.filter((r) => isRight(r.result)).length / run.results.length
}

const average = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

export interface PupilSummary {
  pupil: Pupil
  pre: number | null
  post: number | null
  change: number | null // post - pre, when both exist
  practiceTries: number
  practiceRight: number
  practiceAccuracy: number | null
  /** Share right in the last 20 practice tries */
  recentAccuracy: number | null
  currentStop: number
  stars: number
  needsHelp: boolean
  progress?: Progress
}

export interface ClassSummary {
  pupils: PupilSummary[]
  preAverage: number | null
  postAverage: number | null
  preCount: number
  postCount: number
  /** Average change for pupils who have BOTH tests (fair comparison) */
  pairedChange: number | null
  pairedCount: number
  pairedPre: number | null
  pairedPost: number | null
  wordsPractised: number
  needingHelp: number
  tricky: TrickyWord[]
  byStop: number[] // pupils at each stop; last item = finished the journey
}

export interface TrickyWord {
  word: string
  tries: number
  right: number
  share: number
  mostHeardAs: string | null
}

/** Loads the saved game progress of each pupil. */
export async function loadProgress(pupils: Pupil[]): Promise<Record<string, Progress | undefined>> {
  const entries = await Promise.all(
    pupils.map(async (p) => [p.id, await get<Progress>(progressKey(p.id)).catch(() => undefined)] as const),
  )
  return Object.fromEntries(entries)
}

export function trickyWords(attempts: Attempt[], tests: TestRun[], limit = 6): TrickyWord[] {
  const map = new Map<string, { tries: number; right: number; heard: Map<string, number> }>()
  const add = (word: string, right: boolean, heard?: string) => {
    const key = word.toLowerCase()
    const w = map.get(key) ?? { tries: 0, right: 0, heard: new Map() }
    w.tries++
    if (right) w.right++
    else if (heard && heard !== key) w.heard.set(heard, (w.heard.get(heard) ?? 0) + 1)
    map.set(key, w)
  }
  attempts.filter((a) => a.result !== 'skipped').forEach((a) => add(a.word, isRight(a.result), a.heard))
  tests.forEach((t) => t.results.forEach((r) => add(r.word, isRight(r.result), r.heard)))
  return [...map.entries()]
    .filter(([, w]) => w.tries >= 3)
    .map(([word, w]) => ({
      word,
      tries: w.tries,
      right: w.right,
      share: w.right / w.tries,
      mostHeardAs: [...w.heard.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
    }))
    .sort((a, b) => a.share - b.share || b.tries - a.tries)
    .slice(0, limit)
}

export function summariseClass(
  pupils: Pupil[],
  tests: TestRun[],
  attempts: Attempt[],
  progressById: Record<string, Progress | undefined>,
  stopCount: number,
): ClassSummary {
  const ids = new Set(pupils.map((p) => p.id))
  const classAttempts = attempts.filter((a) => ids.has(a.pupilId))
  const classTests = tests.filter((t) => ids.has(t.pupilId))

  const summaries: PupilSummary[] = pupils.map((pupil) => {
    const pre = testScore(latestTest(classTests, pupil.id, 'pre'))
    const post = testScore(latestTest(classTests, pupil.id, 'post'))
    const mine = classAttempts.filter((a) => a.pupilId === pupil.id && a.result !== 'skipped')
    const right = mine.filter((a) => isRight(a.result)).length
    const recent = mine.slice(-20)
    const recentAccuracy = recent.length ? recent.filter((a) => isRight(a.result)).length / recent.length : null
    const latestScore = post ?? pre
    const progress = progressById[pupil.id]
    return {
      pupil, pre, post,
      change: pre !== null && post !== null ? post - pre : null,
      practiceTries: mine.length,
      practiceRight: right,
      practiceAccuracy: mine.length ? right / mine.length : null,
      recentAccuracy,
      currentStop: progress?.currentStop ?? 0,
      stars: progress?.stars.reduce((a, b) => a + b, 0) ?? 0,
      needsHelp:
        (latestScore !== null && latestScore < HELP_THRESHOLD) ||
        (recent.length >= MIN_PRACTICE_FOR_HELP && recentAccuracy !== null && recentAccuracy < HELP_THRESHOLD),
      progress,
    }
  })

  const paired = summaries.filter((s) => s.pre !== null && s.post !== null)
  const byStop = Array.from({ length: stopCount + 1 }, () => 0)
  summaries.forEach((s) => { byStop[Math.min(s.currentStop, stopCount)]++ })

  return {
    pupils: summaries,
    preAverage: average(summaries.flatMap((s) => (s.pre === null ? [] : [s.pre]))),
    postAverage: average(summaries.flatMap((s) => (s.post === null ? [] : [s.post]))),
    preCount: summaries.filter((s) => s.pre !== null).length,
    postCount: summaries.filter((s) => s.post !== null).length,
    pairedChange: average(paired.map((s) => s.change!)),
    pairedCount: paired.length,
    pairedPre: average(paired.map((s) => s.pre!)),
    pairedPost: average(paired.map((s) => s.post!)),
    wordsPractised: classAttempts.filter((a) => a.result !== 'skipped').length,
    needingHelp: summaries.filter((s) => s.needsHelp).length,
    tricky: trickyWords(classAttempts, classTests),
    byStop,
  }
}

export const pct = (x: number | null | undefined) => (x === null || x === undefined ? '–' : `${Math.round(x * 100)}%`)
export const points = (x: number | null | undefined) =>
  x === null || x === undefined ? '–' : `${x >= 0 ? '+' : ''}${Math.round(x * 100)} pts`
