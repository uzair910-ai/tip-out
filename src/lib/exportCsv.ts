// CSV files for Excel / Google Sheets. Made on this device and downloaded.
import type { Attempt } from './attempts'
import type { ClassSummary } from './stats'
import { isRight } from './stats'
import type { Pupil, SchoolClass, TestRun } from './school'
import { STOPS } from '../content/words'

function cell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const toCsv = (rows: unknown[][]) => rows.map((r) => r.map(cell).join(',')).join('\r\n')
const p100 = (x: number | null) => (x === null ? '' : Math.round(x * 100))
const safe = (s: string) => s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()
const day = () => new Date().toLocaleDateString('en-CA')

export function download(filename: string, text: string) {
  // The BOM (byte order mark) makes Excel read the file as UTF-8.
  const blob = new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** One row per pupil: tests, change, practice. */
export function summaryCsv(cls: SchoolClass, summary: ClassSummary): [string, string] {
  const rows: unknown[][] = [[
    'Class', 'Pupil', 'Pre-test %', 'Post-test %', 'Change (points)', 'Practice tries',
    'Practice right', 'Practice %', 'Current stop', 'Stars', 'Needs help', 'Sample data',
  ]]
  summary.pupils.forEach((s) => rows.push([
    cls.name, s.pupil.name, p100(s.pre), p100(s.post), s.change === null ? '' : Math.round(s.change * 100),
    s.practiceTries, s.practiceRight, p100(s.practiceAccuracy),
    STOPS[s.currentStop] ?? 'Finished', s.stars, s.needsHelp ? 'yes' : 'no', cls.sample ? 'yes' : 'no',
  ]))
  return [`tip-out-${safe(cls.name)}-summary-${day()}.csv`, toCsv(rows)]
}

/** Every pre/post-test answer, one row each. */
export function testsCsv(cls: SchoolClass, pupils: Pupil[], tests: TestRun[]): [string, string] {
  const names = new Map(pupils.map((p) => [p.id, p.name]))
  const rows: unknown[][] = [['Class', 'Pupil', 'Test', 'Date', 'Word', 'Result', 'Right', 'Heard', 'Sample data']]
  tests
    .filter((t) => names.has(t.pupilId))
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((t) => t.results.forEach((r) => rows.push([
      cls.name, names.get(t.pupilId), t.kind, t.date.slice(0, 16).replace('T', ' '), r.word, r.result,
      isRight(r.result) ? 1 : 0, r.heard ?? '', cls.sample ? 'yes' : 'no',
    ])))
  return [`tip-out-${safe(cls.name)}-tests-${day()}.csv`, toCsv(rows)]
}

/** Every practice try, one row each. */
export function practiceCsv(cls: SchoolClass, pupils: Pupil[], attempts: Attempt[]): [string, string] {
  const names = new Map(pupils.map((p) => [p.id, p.name]))
  const rows: unknown[][] = [['Class', 'Pupil', 'Date', 'Level', 'Word', 'Try', 'Result', 'Right', 'Heard', 'Sample data']]
  attempts
    .filter((a) => names.has(a.pupilId))
    .forEach((a) => rows.push([
      cls.name, names.get(a.pupilId), a.date.slice(0, 16).replace('T', ' '), a.level, a.word, a.tryNumber,
      a.result, isRight(a.result) ? 1 : 0, a.heard ?? '', cls.sample ? 'yes' : 'no',
    ]))
  return [`tip-out-${safe(cls.name)}-practice-${day()}.csv`, toCsv(rows)]
}
