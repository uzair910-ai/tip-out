// Classes, pupils and pre/post-test results, saved on this device only
// (IndexedDB). Pupils are stored by first name or nickname only.
import { clear, get, set } from 'idb-keyval'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export interface SchoolClass {
  id: string
  name: string
  /** Pretend data for trying the dashboard. Marked SAMPLE everywhere. */
  sample?: boolean
}

export interface Pupil {
  id: string
  classId: string
  name: string
}

export type TestKind = 'pre' | 'post'
export type TestResultKind = 'correct' | 'error' | 'unclear' | 'teacher-correct' | 'teacher-wrong'

export interface TestResult {
  word: string
  result: TestResultKind
  /** What the speech check heard (text only) */
  heard?: string
}

export interface TestRun {
  id: string
  pupilId: string
  kind: TestKind
  date: string // ISO date and time
  results: TestResult[]
}

export interface SchoolData {
  classes: SchoolClass[]
  pupils: Pupil[]
  tests: TestRun[]
  /** Who is playing on this device: a pupil id, 'guest' (demo), or null (not chosen yet) */
  activePupilId: string | null
}

const KEY = 'tipout.school.v1'
const EMPTY: SchoolData = { classes: [], pupils: [], tests: [], activePupilId: null }

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

/** Where a pupil's game progress is saved. The guest (demo) uses the original key. */
export function progressKey(pupilId: string | null): string {
  return pupilId && pupilId !== 'guest' ? `tipout.progress.${pupilId}` : 'tipout.progress.v1'
}

interface SchoolStore {
  school: SchoolData
  change: (fn: (old: SchoolData) => SchoolData) => void
  addClass: (name: string) => string
  removeClass: (classId: string) => void
  addPupils: (classId: string, names: string[]) => void
  removePupil: (pupilId: string) => void
  setActive: (pupilId: string | null) => void
  saveTest: (run: TestRun) => void
  clearEverything: () => Promise<void>
}

const SchoolContext = createContext<SchoolStore | null>(null)

export function SchoolProvider({ children }: { children: ReactNode }) {
  const [school, setSchool] = useState<SchoolData | null>(null)

  useEffect(() => {
    get<SchoolData>(KEY)
      .then((saved) => setSchool({ ...EMPTY, ...saved }))
      .catch(() => setSchool(EMPTY))
  }, [])

  const change = useCallback((fn: (old: SchoolData) => SchoolData) => {
    setSchool((old) => {
      if (!old) return old
      const next = fn(old)
      set(KEY, next).catch(() => {})
      return next
    })
  }, [])

  const addClass = useCallback((name: string) => {
    const id = newId()
    change((s) => ({ ...s, classes: [...s.classes, { id, name: name.trim() }] }))
    return id
  }, [change])

  const removeClass = useCallback((classId: string) => {
    change((s) => {
      const gone = new Set(s.pupils.filter((p) => p.classId === classId).map((p) => p.id))
      return {
        ...s,
        classes: s.classes.filter((c) => c.id !== classId),
        pupils: s.pupils.filter((p) => !gone.has(p.id)),
        tests: s.tests.filter((t) => !gone.has(t.pupilId)),
        activePupilId: s.activePupilId && gone.has(s.activePupilId) ? null : s.activePupilId,
      }
    })
  }, [change])

  const addPupils = useCallback((classId: string, names: string[]) => {
    const clean = names.map((n) => n.trim()).filter(Boolean)
    change((s) => ({ ...s, pupils: [...s.pupils, ...clean.map((name) => ({ id: newId(), classId, name }))] }))
  }, [change])

  const removePupil = useCallback((pupilId: string) => {
    change((s) => ({
      ...s,
      pupils: s.pupils.filter((p) => p.id !== pupilId),
      tests: s.tests.filter((t) => t.pupilId !== pupilId),
      activePupilId: s.activePupilId === pupilId ? null : s.activePupilId,
    }))
  }, [change])

  const setActive = useCallback((pupilId: string | null) => change((s) => ({ ...s, activePupilId: pupilId })), [change])

  const saveTest = useCallback((run: TestRun) => change((s) => ({ ...s, tests: [...s.tests, run] })), [change])

  const clearEverything = useCallback(async () => {
    await clear().catch(() => {})
    setSchool(EMPTY)
  }, [])

  if (!school) return null
  return (
    <SchoolContext.Provider value={{ school, change, addClass, removeClass, addPupils, removePupil, setActive, saveTest, clearEverything }}>
      {children}
    </SchoolContext.Provider>
  )
}

export function useSchool(): SchoolStore {
  const store = useContext(SchoolContext)
  if (!store) throw new Error('useSchool must be used inside SchoolProvider')
  return store
}

/** The latest test of one kind for a pupil (a new test replaces an older one in results). */
export function latestTest(tests: TestRun[], pupilId: string, kind: TestKind): TestRun | undefined {
  return tests
    .filter((t) => t.pupilId === pupilId && t.kind === kind)
    .sort((a, b) => a.date.localeCompare(b.date))
    .at(-1)
}
