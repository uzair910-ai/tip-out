// Teacher dashboard (laptop or projector layout, Tip Out! look).
// Everything shown here is worked out on this device from saved results.
import {
  ChevronLeft, ClipboardCheck, Download, FileText, Lock, MonitorPlay, Play, Plus, Printer, Sparkles, Trash2, UserPlus, Users, X,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { WauKite } from '../../components/WauKite'
import { STOPS, TEST_WORDS } from '../../content/words'
import { download, practiceCsv, summaryCsv, testsCsv } from '../../lib/exportCsv'
import { FRESH_PROGRESS } from '../../lib/progress'
import { addSampleClass } from '../../lib/sample'
import { latestTest, useSchool, type Pupil, type TestKind } from '../../lib/school'
import { HELP_THRESHOLD, pct, points } from '../../lib/stats'
import { useClassSummary } from '../../lib/useClassSummary'
import { BackupPanel } from './BackupPanel'
import { PinSettings } from './PinSettings'
import { useTeacherLock } from '../../lib/teacherLock'

/** The first pupil in the class who has not done this test yet (or the first pupil). */
export function nextPupilFor(kind: TestKind, pupils: Pupil[], tests: ReturnType<typeof useSchool>['school']['tests'], after?: string) {
  const start = after ? pupils.findIndex((p) => p.id === after) + 1 : 0
  const ordered = [...pupils.slice(start), ...pupils.slice(0, start)]
  return ordered.find((p) => p.id !== after && !latestTest(tests, p.id, kind))
}

export function Dashboard() {
  const { classId } = useParams()
  const { school } = useSchool()
  if (!classId && school.classes.length > 0) return <Navigate to={`/teacher/${school.classes[0].id}`} replace />
  if (classId && !school.classes.some((c) => c.id === classId)) return <Navigate to="/teacher" replace />

  return (
    <div className="flex min-h-dvh flex-col bg-teal-light lg:flex-row">
      <Sidebar classId={classId} />
      <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 lg:p-6">
        {classId ? <ClassView key={classId} classId={classId} /> : <EmptyState />}
      </main>
    </div>
  )
}

// ---------------------------------------------------------------- sidebar
function Sidebar({ classId }: { classId?: string }) {
  const { school, addClass, clearEverything } = useSchool()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const { lock, hasPin } = useTeacherLock()

  function add() {
    if (!name.trim()) return
    const id = addClass(name)
    setName('')
    navigate(`/teacher/${id}`)
  }

  return (
    <aside className="flex shrink-0 flex-col gap-3 bg-teal-deep p-4 text-white lg:min-h-dvh lg:w-[260px]">
      <div className="flex items-center gap-2">
        <WauKite width={40} />
        <div>
          <p className="text-2xl font-extrabold leading-none">Tip Out!</p>
          <p className="text-sm text-teal-pale">Teacher dashboard</p>
        </div>
      </div>
      <Link
        to="/"
        onClick={lock}
        className={`flex h-11 items-center gap-1.5 rounded-xl px-3 font-bold no-underline ${hasPin ? 'bg-kite text-[#2E1A00]' : 'bg-teal-mid text-white'}`}
      >
        {hasPin ? <Lock size={18} aria-hidden="true" /> : <ChevronLeft size={20} aria-hidden="true" />}
        {hasPin ? 'Lock and go to pupil app' : 'Back to pupil app'}
      </Link>
      <PinSettings />

      <nav aria-label="Classes">
        <p className="mb-1 text-xs font-extrabold tracking-wide text-teal-pale">CLASSES</p>
        <ul className="flex flex-col gap-1">
          {school.classes.map((c) => {
            const count = school.pupils.filter((p) => p.classId === c.id).length
            return (
              <li key={c.id}>
                <Link
                  to={`/teacher/${c.id}`}
                  aria-current={c.id === classId ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-xl px-3 font-bold no-underline ${c.id === classId ? 'bg-kite text-[#2E1A00]' : 'text-white hover:bg-teal-mid'}`}
                >
                  <Users size={18} aria-hidden="true" />
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-sm opacity-80">{count}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <form onSubmit={(e) => { e.preventDefault(); add() }} className="flex gap-1.5">
        <label className="sr-only" htmlFor="new-class">New class name</label>
        <input
          id="new-class"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New class, e.g. 3 Cerdik"
          className="h-11 min-w-0 flex-1 rounded-xl bg-white px-3 text-teal-ink placeholder:text-locked-ink"
        />
        <button aria-label="Add class" className="flex h-11 w-11 items-center justify-center rounded-xl bg-kite text-[#2E1A00]">
          <Plus size={22} aria-hidden="true" />
        </button>
      </form>

      <div className="mt-auto flex flex-col gap-2 pt-4">
        <Link to="/print" className="flex h-11 items-center gap-2 rounded-xl bg-teal-mid px-3 font-bold text-white no-underline">
          <Printer size={18} aria-hidden="true" /> Print cube faces (QR)
        </Link>
        <BackupPanel />
        {confirmClear ? (
          <div className="rounded-xl bg-[#5B1520] p-2.5 text-sm">
            <p className="font-bold">Delete every class, pupil, test and practice result on this device? This cannot be undone.</p>
            <div className="mt-2 flex gap-1.5">
              <button
                onClick={async () => { await clearEverything(); window.location.hash = '#/teacher'; window.location.reload() }}
                className="h-11 flex-1 rounded-lg bg-wau font-bold text-white"
              >
                Yes, delete all
              </button>
              <button onClick={() => setConfirmClear(false)} className="h-11 flex-1 rounded-lg bg-white font-bold text-teal-ink">Cancel</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setConfirmClear(true)} className="flex h-11 items-center gap-2 rounded-xl border-2 border-[#E9758F] px-3 font-bold text-[#FFC9D2]">
            <Trash2 size={18} aria-hidden="true" /> Clear all data
          </button>
        )}
        <p className="text-xs leading-snug text-teal-pale">
          Saved on this device only. Nothing is uploaded. Pupils are kept by first name or nickname.
        </p>
      </div>
    </aside>
  )
}

// ---------------------------------------------------------------- empty state
function EmptyState() {
  const { change, addClass } = useSchool()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  return (
    <section className="mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 rounded-[28px] bg-white p-6 text-center">
      <WauKite width={80} />
      <h1 className="text-3xl font-extrabold">Welcome, Cikgu!</h1>
      <p className="text-soft">
        Add your class, type the pupils' first names, then run the pre-test. After some weeks of practice, run the
        post-test to see the change.
      </p>
      <form
        className="flex w-full gap-2"
        onSubmit={(e) => { e.preventDefault(); if (name.trim()) navigate(`/teacher/${addClass(name)}`) }}
      >
        <label className="sr-only" htmlFor="first-class">Class name</label>
        <input id="first-class" value={name} onChange={(e) => setName(e.target.value)} placeholder="Class name, e.g. 4 Bestari"
          className="h-12 min-w-0 flex-1 rounded-xl border-2 border-teal-pale px-3" />
        <button className="h-12 rounded-xl bg-teal-deep px-4 font-bold text-white">Add class</button>
      </form>
      <p className="text-sm text-soft">Or look around first with made-up pupils:</p>
      <button
        onClick={async () => navigate(`/teacher/${await addSampleClass(change)}`)}
        className="flex h-12 items-center gap-2 rounded-xl bg-kite px-4 font-extrabold text-[#2E1A00]"
      >
        <Sparkles size={20} aria-hidden="true" /> Load sample class
      </button>
      <p className="mt-2 text-sm text-soft">Moving from another device? Load its backup file:</p>
      <BackupPanel tone="light" />
    </section>
  )
}

// ---------------------------------------------------------------- one class
function Card({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[22px] bg-white p-4 ${className}`}>
      <h2 className="mb-2 text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  )
}

function Stat({ label, value, note, tone = 'ink' }: { label: string; value: string; note: string; tone?: 'ink' | 'go' | 'wau' | 'kite' }) {
  const colour = { ink: 'text-teal-deep', go: 'text-go-dark', wau: 'text-wau', kite: 'text-kite-deep' }[tone]
  return (
    <div className="rounded-[22px] bg-white px-4 py-3">
      <p className="text-xs font-extrabold tracking-wide text-soft uppercase">{label}</p>
      <p className={`text-[34px] font-extrabold leading-tight ${colour}`}>{value}</p>
      <p className="text-sm text-soft">{note}</p>
    </div>
  )
}

function ClassView({ classId }: { classId: string }) {
  const { addPupils, removePupil, removeClass, setActive } = useSchool()
  const { lock } = useTeacherLock()
  const navigate = useNavigate()
  const { cls, pupils, summary, attempts, tests } = useClassSummary(classId)
  const [names, setNames] = useState('')
  const [confirm, setConfirm] = useState<string | null>(null)
  if (!cls) return null

  const runTest = (kind: TestKind) => {
    const pupil = nextPupilFor(kind, pupils, tests) ?? pupils[0]
    if (pupil) navigate(`/test/${kind}/${pupil.id}`)
  }
  const preDone = pupils.filter((p) => latestTest(tests, p.id, 'pre')).length
  const postDone = pupils.filter((p) => latestTest(tests, p.id, 'post')).length
  const maxAtStop = summary ? Math.max(1, ...summary.byStop) : 1

  return (
    <>
      {/* Header */}
      <header className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-2 text-[30px] font-extrabold leading-tight">
            {cls.name}
            {cls.sample && <span className="rounded-full bg-kite px-2.5 text-sm font-extrabold text-[#2E1A00]">SAMPLE</span>}
          </h1>
          <p className="text-soft">
            {pupils.length} pupils · pre-test {preDone}/{pupils.length} · post-test {postDone}/{pupils.length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button disabled={!pupils.length} onClick={() => runTest('pre')} className="flex h-12 items-center gap-2 rounded-xl bg-teal-deep px-4 font-bold text-white disabled:opacity-40">
            <ClipboardCheck size={20} aria-hidden="true" /> Run pre-test
          </button>
          <button disabled={!pupils.length} onClick={() => runTest('post')} className="flex h-12 items-center gap-2 rounded-xl bg-go-dark px-4 font-bold text-white disabled:opacity-40">
            <ClipboardCheck size={20} aria-hidden="true" /> Run post-test
          </button>
          <Link to={`/teacher/project/${cls.id}`} className="flex h-12 items-center gap-2 rounded-xl bg-kite px-4 font-bold text-[#2E1A00] no-underline">
            <MonitorPlay size={20} aria-hidden="true" /> Project to class
          </Link>
        </div>
      </header>

      {cls.sample && (
        <p className="rounded-xl bg-[#FFF1DC] px-3 py-2 text-sm font-bold text-kite-deep">
          This is a sample class with made-up pupils and results, for trying the dashboard. Do not use it as evidence.
        </p>
      )}

      {!summary ? (
        <p className="text-soft">Loading results…</p>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Stat label="Pre-test" value={pct(summary.preAverage)} note={`class average · ${summary.preCount} pupils`} />
            <Stat
              label="Post-test"
              value={pct(summary.postAverage)}
              tone="go"
              note={summary.pairedCount ? `${points(summary.pairedChange)} for the ${summary.pairedCount} who did both` : `${summary.postCount} pupils so far`}
            />
            <Stat label="Words practised" value={String(summary.wordsPractised)} tone="kite" note="practice tries saved" />
            <Stat label="Need help" value={String(summary.needingHelp)} tone="wau" note={`below ${Math.round(HELP_THRESHOLD * 100)}% right lately`} />
          </div>

          <div className="grid gap-3 lg:grid-cols-[3fr_2fr]">
            <Card title="Trickiest words">
              {summary.tricky.length === 0 ? (
                <p className="text-soft">Words show here once pupils have tried them at least 3 times.</p>
              ) : (
                <table className="w-full text-left">
                  <thead className="text-sm text-soft">
                    <tr><th className="py-1 font-bold">Word</th><th className="font-bold">Most heard as</th><th className="font-bold">Tries</th><th className="w-[38%] font-bold">% right</th></tr>
                  </thead>
                  <tbody>
                    {summary.tricky.map((w) => (
                      <tr key={w.word} className="border-t border-teal-light">
                        <td className="py-1.5 text-lg font-extrabold">{w.word}</td>
                        <td className="font-bold text-wau">{w.mostHeardAs ? `"${w.mostHeardAs}"` : '–'}</td>
                        <td className="text-soft">{w.tries}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="h-3 flex-1 rounded-full bg-teal-light">
                              <div className={`h-3 rounded-full ${w.share < 0.5 ? 'bg-wau' : w.share < 0.75 ? 'bg-kite' : 'bg-go'}`} style={{ width: `${Math.max(4, w.share * 100)}%` }} />
                            </div>
                            <span className="w-10 text-right font-bold">{pct(w.share)}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Card>

            <Card title="Pupils by stop">
              <ul className="flex flex-col gap-1.5">
                {[...STOPS, 'Finished'].map((stop, i) => (
                  <li key={stop} className="flex items-center gap-2">
                    <span className="w-20 text-sm font-bold">{i + 1 <= STOPS.length ? `${i + 1}. ${stop}` : stop}</span>
                    <div className="h-6 flex-1 rounded-lg bg-teal-light">
                      <div className="flex h-6 items-center justify-end rounded-lg bg-teal-mid pr-1.5 text-sm font-bold text-white"
                        style={{ width: `${(summary.byStop[i] / maxAtStop) * 100}%`, minWidth: summary.byStop[i] ? 26 : 0 }}>
                        {summary.byStop[i] || ''}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Pupils */}
          <Card title={`Pupils (${pupils.length})`}>
            {pupils.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead className="text-sm text-soft">
                    <tr>
                      <th className="py-1 font-bold">Pupil</th><th className="font-bold">Stop</th><th className="font-bold">Pre</th>
                      <th className="font-bold">Post</th><th className="font-bold">Change</th><th className="font-bold">Practice</th><th className="font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.pupils.map((s) => (
                      <tr key={s.pupil.id} className="border-t border-teal-light">
                        <td className="py-1.5">
                          <div className="flex items-center gap-2">
                            <Avatar look={(s.progress ?? FRESH_PROGRESS).avatar} size={36} />
                            <span className="font-extrabold">{s.pupil.name}</span>
                            {s.needsHelp && <span className="rounded-full bg-[#FDE3E6] px-2 text-xs font-bold text-[#A3182B]">needs help</span>}
                          </div>
                        </td>
                        <td className="text-sm">{STOPS[s.currentStop] ?? 'Finished'}</td>
                        <td>{testButton(s.pupil.id, 'pre', s.pre)}</td>
                        <td>{testButton(s.pupil.id, 'post', s.post)}</td>
                        <td className={`font-bold ${s.change === null ? 'text-soft' : s.change >= 0 ? 'text-go-dark' : 'text-wau'}`}>{points(s.change)}</td>
                        <td className="text-sm">{s.practiceTries ? `${pct(s.practiceAccuracy)} of ${s.practiceTries}` : '–'}</td>
                        <td>
                          {confirm === s.pupil.id ? (
                            <span className="flex gap-1">
                              <button onClick={() => { removePupil(s.pupil.id); setConfirm(null) }} className="h-10 rounded-lg bg-wau px-2 text-sm font-bold text-white">Remove</button>
                              <button onClick={() => setConfirm(null)} aria-label="Cancel" className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-teal-pale"><X size={18} aria-hidden="true" /></button>
                            </span>
                          ) : (
                            <span className="flex gap-1">
                              <button
                                onClick={() => { setActive(s.pupil.id); lock(); navigate('/') }}
                                className="flex h-10 items-center gap-1 rounded-lg bg-teal-light px-2 text-sm font-bold"
                              >
                                <Play size={16} aria-hidden="true" /> Play as
                              </button>
                              <button onClick={() => setConfirm(s.pupil.id)} aria-label={`Remove ${s.pupil.name}`} className="flex h-10 w-10 items-center justify-center rounded-lg text-[#A3182B]">
                                <Trash2 size={18} aria-hidden="true" />
                              </button>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <form
              className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end"
              onSubmit={(e) => {
                e.preventDefault()
                const list = names.split(/[\n,]/).map((n) => n.trim()).filter(Boolean)
                if (list.length) { addPupils(cls.id, list); setNames('') }
              }}
            >
              <label className="flex-1 text-sm font-bold text-soft">
                Add pupils: first names or nicknames only, separated by commas or new lines
                <textarea value={names} onChange={(e) => setNames(e.target.value)} rows={2} placeholder="Aina, Haziq, Mei Ling"
                  className="mt-1 block w-full rounded-xl border-2 border-teal-pale px-3 py-2 text-base font-medium text-teal-ink" />
              </label>
              <button className="flex h-12 items-center justify-center gap-2 rounded-xl bg-teal-deep px-4 font-bold text-white">
                <UserPlus size={20} aria-hidden="true" /> Add pupils
              </button>
            </form>
          </Card>

          {/* Export */}
          <Card title="Export">
            <div className="flex flex-wrap gap-2">
              <Link to={`/teacher/report/${cls.id}`} className="flex h-12 items-center gap-2 rounded-xl bg-teal-deep px-4 font-bold text-white no-underline">
                <FileText size={20} aria-hidden="true" /> Report (print or save PDF)
              </Link>
              <button onClick={() => download(...summaryCsv(cls, summary))} className="flex h-12 items-center gap-2 rounded-xl border-2 border-teal-deep px-4 font-bold">
                <Download size={20} aria-hidden="true" /> Pupils summary (CSV)
              </button>
              <button onClick={() => download(...testsCsv(cls, pupils, tests))} className="flex h-12 items-center gap-2 rounded-xl border-2 border-teal-deep px-4 font-bold">
                <Download size={20} aria-hidden="true" /> Test answers (CSV)
              </button>
              <button onClick={() => download(...practiceCsv(cls, pupils, attempts))} className="flex h-12 items-center gap-2 rounded-xl border-2 border-teal-deep px-4 font-bold">
                <Download size={20} aria-hidden="true" /> Practice tries (CSV)
              </button>
            </div>
            <p className="mt-2 text-sm text-soft">
              Test words ({TEST_WORDS.length}): {TEST_WORDS.join(', ')}. CSV files open in Excel or Google Sheets.
            </p>
          </Card>

          <div className="flex justify-end">
            {confirm === 'class' ? (
              <span className="flex items-center gap-2 text-sm font-bold">
                Remove {cls.name} and all its pupils and tests?
                <button onClick={() => { removeClass(cls.id); navigate('/teacher') }} className="h-11 rounded-xl bg-wau px-3 text-white">Yes, remove</button>
                <button onClick={() => setConfirm(null)} className="h-11 rounded-xl border-2 border-teal-pale px-3">Cancel</button>
              </span>
            ) : (
              <button onClick={() => setConfirm('class')} className="flex h-11 items-center gap-2 rounded-xl px-3 font-bold text-[#A3182B]">
                <Trash2 size={18} aria-hidden="true" /> Remove this class
              </button>
            )}
          </div>
        </>
      )}
    </>
  )

  function testButton(pupilId: string, kind: TestKind, score: number | null) {
    const done = score !== null
    return (
      <Link
        to={`/test/${kind}/${pupilId}`}
        title={done ? `Run the ${kind}-test again (replaces this result)` : `Run the ${kind}-test`}
        className={`inline-flex h-10 min-w-14 items-center justify-center rounded-lg px-2 font-bold no-underline ${
          done ? (score! < HELP_THRESHOLD ? 'bg-[#FDE3E6] text-[#A3182B]' : 'bg-[#DDF5EA] text-go-dark') : 'border-2 border-dashed border-teal-pale text-soft'
        }`}
      >
        {done ? pct(score) : 'Run'}
      </Link>
    )
  }
}
