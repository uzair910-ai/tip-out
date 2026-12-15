// A pretend class for trying the teacher dashboard. Everything it makes is
// marked as SAMPLE so it is never mistaken for real impact evidence.
import { set, update } from 'idb-keyval'
import { LEVELS, STOPS, TEST_WORDS, findItem } from '../content/words'
import type { Attempt } from './attempts'
import { FRESH_PROGRESS, type Progress } from './progress'
import { newId, progressKey, type Pupil, type SchoolData, type TestResult, type TestRun } from './school'

const NAMES = ['Aina', 'Haziq', 'Mei Ling', 'Arjun', 'Nurul', 'Danial', 'Siti', 'Kavin', 'Hana', 'Irfan']
const HEADS = ['tudung', 'songkok', 'hair', 'plain', 'tudung', 'cap', 'tudung', 'hair', 'hair', 'songkok'] as const
const SKINS = [1, 2, 0, 3, 1, 2, 2, 3, 0, 1] as const

// Small seeded random numbers so the sample looks the same every time.
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

export async function addSampleClass(change: (fn: (s: SchoolData) => SchoolData) => void): Promise<string> {
  const rand = seeded(42)
  const classId = newId()
  const pupils: Pupil[] = NAMES.map((name) => ({ id: newId(), classId, name }))
  const tests: TestRun[] = []
  const attempts: Attempt[] = []
  const now = Date.now()
  const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString()

  for (const [i, pupil] of pupils.entries()) {
    const skill = 0.2 + rand() * 0.35 // pre-test level
    const gain = 0.15 + rand() * 0.35 // improvement after practice
    const test = (kind: 'pre' | 'post', chance: number, when: number) => {
      const results: TestResult[] = TEST_WORDS.map((word) => {
        const partner = findItem(word)?.item.partner
        return rand() < chance
          ? { word, result: 'correct' as const }
          : { word, result: partner ? ('error' as const) : ('unclear' as const), heard: partner }
      })
      tests.push({ id: newId(), pupilId: pupil.id, kind, date: daysAgo(when), results })
    }
    test('pre', skill, 21)
    if (i < NAMES.length - 1) test('post', Math.min(0.95, skill + gain), 1) // one pupil missed the post-test

    const stop = Math.min(STOPS.length - 1, Math.floor(rand() * 4))
    for (let level = 1; level <= stop + 1; level++) {
      for (const item of LEVELS[level - 1].items.slice(0, 6)) {
        const right = rand() < skill + gain * 0.7
        attempts.push({
          pupilId: pupil.id, pupil: pupil.name, level, word: item.text, tryNumber: 1, date: daysAgo(14 - level),
          result: right ? 'correct' : item.partner ? 'error' : 'unclear', heard: right ? undefined : item.partner,
        })
      }
    }
    const progress: Progress = {
      ...FRESH_PROGRESS,
      name: pupil.name,
      avatar: { skin: SKINS[i], head: HEADS[i], colour: i % 5, buddy: (['none', 'hornbill', 'cat', 'turtle'] as const)[i % 4], cape: false },
      currentStop: stop,
      stars: STOPS.map((_, s) => (s < stop ? 1 + Math.floor(rand() * 3) : 0)),
      wind: Math.floor(rand() * 90),
      coins: Math.floor(rand() * 300),
      totalCorrect: attempts.filter((a) => a.pupilId === pupil.id && a.result === 'correct').length,
    }
    await set(progressKey(pupil.id), progress)
  }

  await update<Attempt[]>('tipout.attempts.v1', (old) => [...(old ?? []), ...attempts])
  change((s) => ({
    ...s,
    classes: [...s.classes, { id: classId, name: '4 Bestari (sample)', sample: true }],
    pupils: [...s.pupils, ...pupils],
    tests: [...s.tests, ...tests],
  }))
  return classId
}
