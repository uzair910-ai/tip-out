// Backup file: everything Tip Out! has saved on this device (classes, pupils,
// tests, practice tries and each pupil's game progress) in one .json file.
// The file stays with the teacher: it is downloaded, never uploaded.
import { del, entries, get, set, setMany } from 'idb-keyval'
import type { Attempt } from './attempts'
import type { Progress } from './progress'
import type { SchoolData } from './school'

const PREFIX = 'tipout.'
const SCHOOL_KEY = 'tipout.school.v1'
const ATTEMPTS_KEY = 'tipout.attempts.v1'
const LAST_BACKUP = 'tipout.lastBackup' // kept in localStorage, not in the backup

export interface BackupFile {
  app: 'tip-out'
  version: 1
  created: string
  data: Record<string, unknown>
}

export interface BackupSummary {
  created: string
  classes: number
  pupils: number
  tests: number
  tries: number
  sample: boolean
}

/** Everything saved under Tip Out!'s keys on this device. */
async function readAll(): Promise<Record<string, unknown>> {
  const all = await entries()
  return Object.fromEntries(all.filter(([k]) => typeof k === 'string' && k.startsWith(PREFIX)) as [string, unknown][])
}

export async function saveBackup(): Promise<void> {
  const file: BackupFile = { app: 'tip-out', version: 1, created: new Date().toISOString(), data: await readAll() }
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tip-out-backup-${new Date().toLocaleDateString('en-CA')}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  try { localStorage.setItem(LAST_BACKUP, file.created) } catch { /* private mode */ }
}

export function lastBackupDate(): string | null {
  try { return localStorage.getItem(LAST_BACKUP) } catch { return null }
}

/** Reads a chosen file and checks that it really is a Tip Out! backup. */
export async function readBackup(file: File): Promise<BackupFile> {
  let parsed: unknown
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    throw new Error('This file is not a Tip Out! backup.')
  }
  const b = parsed as Partial<BackupFile>
  if (!b || b.app !== 'tip-out' || typeof b.data !== 'object' || b.data === null) throw new Error('This file is not a Tip Out! backup.')
  if (b.version !== 1) throw new Error('This backup was made by a newer version of Tip Out!. Open the app online to update it first.')
  const data = Object.fromEntries(Object.entries(b.data).filter(([k]) => k.startsWith(PREFIX)))
  const school = data[SCHOOL_KEY] as SchoolData | undefined
  if (school && (!Array.isArray(school.classes) || !Array.isArray(school.pupils) || !Array.isArray(school.tests))) {
    throw new Error('This backup file is damaged.')
  }
  if (data[ATTEMPTS_KEY] !== undefined && !Array.isArray(data[ATTEMPTS_KEY])) throw new Error('This backup file is damaged.')
  return { app: 'tip-out', version: 1, created: String(b.created ?? ''), data }
}

export function summariseBackup(b: BackupFile): BackupSummary {
  const school = b.data[SCHOOL_KEY] as SchoolData | undefined
  const attempts = (b.data[ATTEMPTS_KEY] as Attempt[] | undefined) ?? []
  return {
    created: b.created,
    classes: school?.classes.length ?? 0,
    pupils: school?.pupils.length ?? 0,
    tests: school?.tests.length ?? 0,
    tries: attempts.length,
    sample: school?.classes.some((c) => c.sample) ?? false,
  }
}

/** Replace: this device ends up exactly like the backup. */
export async function replaceWithBackup(b: BackupFile): Promise<void> {
  const current = await readAll()
  await Promise.all(Object.keys(current).filter((k) => !(k in b.data)).map((k) => del(k)))
  await setMany(Object.entries(b.data))
}

function unionBy<T>(mine: T[], theirs: T[], key: (x: T) => string): T[] {
  const seen = new Set(mine.map(key))
  return [...mine, ...theirs.filter((x) => !seen.has(key(x)))]
}

const progressScore = (p?: Progress) => (p ? p.totalCorrect * 10 + p.stars.reduce((a, s) => a + s, 0) : -1)

/**
 * Add: combine the backup with what is already here. Nothing on this device
 * is deleted. Same class, pupil or test (same id) is kept once. For a pupil
 * who played on both devices, the further-along progress is kept.
 */
export async function mergeBackup(b: BackupFile): Promise<void> {
  const here = await readAll()

  const mineSchool = (here[SCHOOL_KEY] as SchoolData | undefined) ?? { classes: [], pupils: [], tests: [], activePupilId: null }
  const theirSchool = b.data[SCHOOL_KEY] as SchoolData | undefined
  if (theirSchool) {
    await set(SCHOOL_KEY, {
      ...mineSchool,
      classes: unionBy(mineSchool.classes, theirSchool.classes, (c) => c.id),
      pupils: unionBy(mineSchool.pupils, theirSchool.pupils, (p) => p.id),
      tests: unionBy(mineSchool.tests, theirSchool.tests, (t) => t.id),
    })
  }

  const theirTries = b.data[ATTEMPTS_KEY] as Attempt[] | undefined
  if (theirTries) {
    const mine = ((await get<Attempt[]>(ATTEMPTS_KEY)) ?? [])
    const merged = unionBy(mine, theirTries, (a) => `${a.pupilId}|${a.date}|${a.word}|${a.tryNumber}`)
    merged.sort((x, y) => x.date.localeCompare(y.date))
    await set(ATTEMPTS_KEY, merged)
  }

  for (const [key, value] of Object.entries(b.data)) {
    if (!key.startsWith('tipout.progress.')) continue
    if (progressScore(value as Progress) > progressScore(here[key] as Progress | undefined)) await set(key, value)
  }
}
