// Pre-test / post-test: the same 10 words, one try each, no hints.
// The speech check listens, and the teacher can always decide by ear.
// Only text results are saved, never audio.
import { Check, ChevronLeft, ClipboardCheck, Mic, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { findItem, TEST_WORDS } from '../content/words'
import { judge, listen, speechUnavailableReason, type Listener, type ListenFailure } from '../lib/speech'
import { latestTest, newId, useSchool, type TestKind, type TestResult } from '../lib/school'
import { pct, testScore } from '../lib/stats'
import { nextPupilFor } from './teacher/Dashboard'

type Stage = 'intro' | 'words' | 'done'

export function TestRunner() {
  const { kind, pupilId } = useParams()
  const { school } = useSchool()
  const pupil = school.pupils.find((p) => p.id === pupilId)
  if (!pupil || (kind !== 'pre' && kind !== 'post')) return <Navigate to="/teacher" replace />
  // key: a fresh test whenever the pupil or test kind changes
  return <Runner key={`${kind}-${pupil.id}`} kind={kind} pupilId={pupil.id} />
}

function Runner({ kind, pupilId }: { kind: TestKind; pupilId: string }) {
  const { school, saveTest } = useSchool()
  const navigate = useNavigate()
  const pupil = school.pupils.find((p) => p.id === pupilId)!
  const classPupils = school.pupils.filter((p) => p.classId === pupil.classId)
  const previous = latestTest(school.tests, pupilId, kind)
  const label = kind === 'pre' ? 'Pre-test' : 'Post-test'

  const [stage, setStage] = useState<Stage>('intro')
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<TestResult[]>([])
  const [pending, setPending] = useState<TestResult | null>(null)
  const [listening, setListening] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [speechOff, setSpeechOff] = useState<string | null>(() => speechUnavailableReason())
  const listener = useRef<Listener | null>(null)
  const [saved, setSaved] = useState<number | null>(null)

  useEffect(() => () => listener.current?.cancel(), [])

  const word = TEST_WORDS[index]
  const item = findItem(word)?.item ?? { text: word, sound: 'th-voiceless' as const }

  function commit(r: TestResult) {
    listener.current?.cancel()
    setListening(false)
    setPending(null)
    setNote(null)
    const all = [...results, r]
    setResults(all)
    if (all.length < TEST_WORDS.length) {
      setIndex(all.length)
      return
    }
    const run = { id: newId(), pupilId, kind, date: new Date().toISOString(), results: all }
    saveTest(run)
    setSaved(testScore(run))
    setStage('done')
  }

  function startListening() {
    if (listening) return
    setPending(null)
    setNote(null)
    setListening(true)
    listener.current = listen(
      (alts) => {
        setListening(false)
        const j = judge(alts, item)
        setPending({ word, result: j.kind, heard: j.heard || undefined })
      },
      (why: ListenFailure) => {
        setListening(false)
        if (why === 'no-speech' || why === 'other') {
          setNote('Nothing was heard. Tap the mic and say the word again.')
          return
        }
        const reasons: Record<string, string> = {
          'not-allowed': 'The microphone is off. Please judge by ear.',
          network: 'Speech checking needs the internet. Please judge by ear.',
          unsupported: 'This browser cannot check speech. Please judge by ear.',
        }
        setSpeechOff(reasons[why])
      },
    )
  }

  const next = nextPupilFor(kind, classPupils, school.tests, pupilId)

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-2 rounded-b-[28px] bg-teal-deep px-3 pt-[max(14px,env(safe-area-inset-top))] pb-4 text-white">
        <Link to={`/teacher/${pupil.classId}`} aria-label="Back to dashboard" className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-mid text-white">
          <ChevronLeft size={26} aria-hidden="true" />
        </Link>
        <div className="flex-1">
          <p className="text-sm font-bold text-teal-pale">{label}</p>
          <h1 className="text-2xl font-extrabold leading-tight">{pupil.name}</h1>
        </div>
        {stage === 'words' && (
          <span className="rounded-full bg-kite px-3 py-1 font-extrabold text-[#2E1A00]">
            {index + 1} / {TEST_WORDS.length}
          </span>
        )}
      </header>

      <main className="flex flex-1 flex-col gap-3 px-3.5 py-4">
        {stage === 'intro' && (
          <section className="flex flex-1 flex-col gap-3 rounded-[24px] bg-white p-5">
            <ClipboardCheck size={44} className="text-teal-mid" aria-hidden="true" />
            <h2 className="text-[26px] font-extrabold leading-tight">{label}: {TEST_WORDS.length} words</h2>
            <ul className="list-disc space-y-1 pl-5 text-[17px]">
              <li>{pupil.name} reads each word once. No hints are shown.</li>
              <li>Tap the mic, or decide yourself with <b>Correct</b> / <b>Not correct</b>.</li>
              <li>Results are saved as text on this device. No sound is recorded.</li>
            </ul>
            {previous && (
              <p className="rounded-xl bg-[#FFF1DC] px-3 py-2 text-sm font-bold text-kite-deep">
                {pupil.name} already has a {label.toLowerCase()} ({pct(testScore(previous))}, {new Date(previous.date).toLocaleDateString()}).
                A new test will replace it in the results.
              </p>
            )}
            {speechOff && <p className="text-sm font-bold text-kite-deep">{speechOff} You will judge by ear.</p>}
            <button onClick={() => setStage('words')} className="mt-auto h-14 rounded-[18px] bg-kite text-xl font-extrabold text-[#2E1A00]">
              Start {label.toLowerCase()}
            </button>
          </section>
        )}

        {stage === 'words' && (
          <>
            <div className="h-2.5 rounded-full bg-white" aria-hidden="true">
              <div className="h-2.5 rounded-full bg-go transition-all" style={{ width: `${(index / TEST_WORDS.length) * 100}%` }} />
            </div>
            <section className="flex flex-1 flex-col items-center justify-center gap-2 rounded-[28px] bg-white p-6 text-center">
              <p className="text-sm font-bold text-soft">Read this word</p>
              <p className="text-[64px] font-extrabold leading-none text-teal-ink">{word}</p>
              <div className="min-h-12 pt-2" aria-live="polite">
                {pending && (
                  <p className="text-lg font-bold text-teal-mid">
                    Got it
                    <span className="block text-sm font-medium text-soft">heard: "{pending.heard ?? '…'}"</span>
                  </p>
                )}
                {note && <p className="font-bold text-kite-deep">{note}</p>}
                {listening && <p className="font-bold text-wau">Listening…</p>}
              </div>
            </section>

            <div className="flex items-center justify-center gap-3">
              {!speechOff && (
                <button
                  onClick={startListening}
                  aria-label={listening ? 'Listening' : 'Tap and say the word'}
                  className={`flex h-24 w-24 items-center justify-center rounded-full border-[7px] ${listening ? 'listening border-[#FFB3BD] bg-wau text-white' : 'border-[#FFD9A0] bg-kite text-teal-ink'}`}
                >
                  <Mic size={40} aria-hidden="true" />
                </button>
              )}
              {pending && (
                <button onClick={() => commit(pending)} className="h-16 flex-1 rounded-[18px] bg-teal-deep text-xl font-extrabold text-white">
                  Next word
                </button>
              )}
            </div>

            <div className="rounded-[20px] bg-white p-3">
              <p className="mb-2 text-center text-sm font-bold text-soft">
                {pending ? 'Teacher: disagree with the speech check? Decide here.' : 'Teacher decides by ear'}
              </p>
              <div className="flex gap-2">
                <button onClick={() => commit({ word, result: 'teacher-correct', heard: pending?.heard })} className="flex h-14 flex-1 items-center justify-center gap-1.5 rounded-[16px] bg-go text-lg font-extrabold text-white">
                  <Check size={22} aria-hidden="true" /> Correct
                </button>
                <button onClick={() => commit({ word, result: 'teacher-wrong', heard: pending?.heard })} className="flex h-14 flex-1 items-center justify-center gap-1.5 rounded-[16px] bg-wau text-lg font-extrabold text-white">
                  <X size={22} aria-hidden="true" /> Not correct
                </button>
              </div>
            </div>
          </>
        )}

        {stage === 'done' && (
          <section className="flex flex-1 flex-col items-center gap-3 rounded-[24px] bg-white p-5 text-center">
            <Check size={52} className="rounded-full bg-go p-2 text-white" aria-hidden="true" />
            <h2 className="text-[28px] font-extrabold leading-tight">Thank you, {pupil.name}!</h2>
            <p className="text-soft">{label} saved on this device.</p>
            <p className="text-[44px] font-extrabold text-teal-deep">{pct(saved)}</p>
            <ul className="flex flex-wrap justify-center gap-1.5">
              {results.map((r) => {
                const ok = r.result === 'correct' || r.result === 'teacher-correct'
                return (
                  <li key={r.word} className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${ok ? 'bg-[#DDF5EA] text-go-dark' : 'bg-[#FDE3E6] text-[#A3182B]'}`}>
                    {r.word} {ok ? '✓' : '✗'}
                  </li>
                )
              })}
            </ul>
            <div className="mt-auto flex w-full flex-col gap-2">
              {next && (
                <button onClick={() => navigate(`/test/${kind}/${next.id}`, { replace: true })} className="h-14 rounded-[18px] bg-kite text-xl font-extrabold text-[#2E1A00]">
                  Next pupil: {next.name}
                </button>
              )}
              <Link to={`/teacher/${pupil.classId}`} className="flex h-14 items-center justify-center rounded-[18px] bg-teal-deep text-lg font-bold text-white no-underline">
                Back to dashboard
              </Link>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
