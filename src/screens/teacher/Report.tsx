// A printable A4 report. "Save as PDF" in the print window makes the PDF.
import { ChevronLeft, Printer } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { WauKite } from '../../components/WauKite'
import { STOPS, TEST_WORDS } from '../../content/words'
import { HELP_THRESHOLD, pct, points } from '../../lib/stats'
import { useClassSummary } from '../../lib/useClassSummary'

function BarChart({ pre, post }: { pre: number | null; post: number | null }) {
  const bars = [
    { label: 'Pre-test', value: pre, fill: '#9CC5BE' },
    { label: 'Post-test', value: post, fill: '#F6A13A' },
  ]
  return (
    <svg viewBox="0 0 260 170" className="w-[70mm]" role="img" aria-label={`Pre-test ${pct(pre)}, post-test ${pct(post)}`}>
      {[0, 25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line x1="34" x2="250" y1={140 - t * 1.2} y2={140 - t * 1.2} stroke="#DCE9E7" />
          <text x="28" y={144 - t * 1.2} fontSize="10" textAnchor="end" fill="#4D6E74">{t}%</text>
        </g>
      ))}
      {bars.map((b, i) => {
        const h = (b.value ?? 0) * 120
        const x = 60 + i * 100
        return (
          <g key={b.label}>
            <rect x={x} y={140 - h} width="70" height={h} rx="6" fill={b.fill} />
            <text x={x + 35} y={134 - h} fontSize="14" fontWeight="800" textAnchor="middle" fill="#0F3A44">{pct(b.value)}</text>
            <text x={x + 35} y="158" fontSize="12" fontWeight="700" textAnchor="middle" fill="#0F3A44">{b.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function Report() {
  const { classId } = useParams()
  const { cls, summary } = useClassSummary(classId)
  const [date] = useState(() => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))
  if (!cls) return <Navigate to="/teacher" replace />

  return (
    <div className="min-h-dvh bg-[#EEF3F2] print:bg-white">
      <div className="no-print sticky top-0 z-10 flex items-center gap-2 bg-teal-deep px-4 py-3 text-white">
        <Link to={`/teacher/${cls.id}`} className="flex h-11 items-center gap-1 rounded-xl bg-teal-mid px-3 font-bold text-white no-underline">
          <ChevronLeft size={20} aria-hidden="true" /> Dashboard
        </Link>
        <p className="flex-1 text-sm text-teal-pale">To make a PDF, press Print and choose "Save as PDF".</p>
        <button onClick={() => window.print()} className="flex h-11 items-center gap-2 rounded-xl bg-kite px-4 font-extrabold text-[#2E1A00]">
          <Printer size={20} aria-hidden="true" /> Print / Save PDF
        </button>
      </div>

      <article className="relative mx-auto my-4 w-[210mm] max-w-full bg-white p-[12mm] text-[11pt] text-teal-ink shadow print:my-0 print:p-0 print:shadow-none">
        {cls.sample && (
          <p aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center text-[80pt] font-extrabold text-wau/10 [transform:rotate(-30deg)]">
            SAMPLE
          </p>
        )}
        <header className="flex items-center gap-3 border-b-4 border-kite pb-2">
          <WauKite width={44} />
          <div className="flex-1">
            <h1 className="text-[22pt] font-extrabold leading-none">Tip Out! impact report</h1>
            <p className="text-soft">Pronouncing /θ/ and /ð/ ("th") · {cls.name}{cls.sample ? ' · SAMPLE DATA, NOT REAL PUPILS' : ''}</p>
          </div>
          <p className="text-right text-sm text-soft">{date}</p>
        </header>

        {!summary ? (
          <p className="mt-4">Loading…</p>
        ) : (
          <>
            <section className="mt-4 flex items-center gap-6">
              <BarChart
                pre={summary.pairedCount ? summary.pairedPre : summary.preAverage}
                post={summary.pairedCount ? summary.pairedPost : summary.postAverage}
              />
              <div className="flex-1 space-y-1.5">
                <h2 className="text-[14pt] font-extrabold">Summary</h2>
                <p>
                  <b>{summary.pupils.length}</b> pupils. Pre-test done by <b>{summary.preCount}</b>, post-test by <b>{summary.postCount}</b>.
                </p>
                {summary.pairedCount > 0 ? (
                  <p>
                    For the <b>{summary.pairedCount}</b> pupils who did both tests, the average score went from{' '}
                    <b>{pct(summary.pairedPre)}</b> to <b>{pct(summary.pairedPost)}</b> (<b>{points(summary.pairedChange)}</b>).
                  </p>
                ) : (
                  <p>No pupil has done both tests yet, so the change cannot be shown.</p>
                )}
                <p><b>{summary.wordsPractised}</b> practice tries were saved in the app.</p>
                <p><b>{summary.needingHelp}</b> pupils may need more help (below {Math.round(HELP_THRESHOLD * 100)}% right recently).</p>
              </div>
            </section>

            <section className="mt-4">
              <h2 className="text-[14pt] font-extrabold">Pupils</h2>
              <table className="mt-1 w-full border-collapse text-left text-[10pt]">
                <thead>
                  <tr className="bg-teal-light">
                    {['Pupil', 'Pre-test', 'Post-test', 'Change', 'Practice right', 'Stop reached', 'Note'].map((h) => (
                      <th key={h} className="border border-[#C9DEDA] px-1.5 py-1 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {summary.pupils.map((s) => (
                    <tr key={s.pupil.id} className="break-inside-avoid">
                      <td className="border border-[#C9DEDA] px-1.5 py-0.5 font-bold">{s.pupil.name}</td>
                      <td className="border border-[#C9DEDA] px-1.5">{pct(s.pre)}</td>
                      <td className="border border-[#C9DEDA] px-1.5">{pct(s.post)}</td>
                      <td className="border border-[#C9DEDA] px-1.5">{points(s.change)}</td>
                      <td className="border border-[#C9DEDA] px-1.5">{s.practiceTries ? `${pct(s.practiceAccuracy)} of ${s.practiceTries}` : '–'}</td>
                      <td className="border border-[#C9DEDA] px-1.5">{STOPS[s.currentStop] ?? 'Finished'}</td>
                      <td className="border border-[#C9DEDA] px-1.5">{s.needsHelp ? 'Needs help' : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="mt-4 break-inside-avoid">
              <h2 className="text-[14pt] font-extrabold">Trickiest words</h2>
              {summary.tricky.length === 0 ? (
                <p>Not enough tries yet.</p>
              ) : (
                <table className="mt-1 w-full border-collapse text-left text-[10pt]">
                  <thead>
                    <tr className="bg-teal-light">
                      {['Word', 'Most heard as', 'Tries', '% right'].map((h) => <th key={h} className="border border-[#C9DEDA] px-1.5 py-1 font-bold">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {summary.tricky.map((w) => (
                      <tr key={w.word}>
                        <td className="border border-[#C9DEDA] px-1.5 font-bold">{w.word}</td>
                        <td className="border border-[#C9DEDA] px-1.5">{w.mostHeardAs ?? '–'}</td>
                        <td className="border border-[#C9DEDA] px-1.5">{w.tries}</td>
                        <td className="border border-[#C9DEDA] px-1.5">{pct(w.share)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="mt-4 break-inside-avoid text-[9.5pt] leading-snug">
              <h2 className="text-[14pt] font-extrabold">How the results were collected</h2>
              <p>
                Pre-test and post-test use the same {TEST_WORDS.length} words: {TEST_WORDS.join(', ')}. Each pupil reads each word
                once with no hints. If a pupil did a test more than once, only the latest result is counted. The change is worked
                out only for pupils who did both tests, so the comparison is fair.
              </p>
              <p className="mt-1">
                <b>About the speech check.</b> The app uses the browser's speech recognition. It recognises whole words, not single
                sounds, so it is a helpful guide, not a precise pronunciation score. It can be less accurate with Malaysian accents
                and needs the internet in Chrome. The teacher could overrule it by ear at any time ("teacher-correct" or
                "teacher-wrong" in the CSV file). Practice results judged by a friend are counted as practice only.
              </p>
              <p className="mt-1">
                <b>Privacy.</b> Pupils are recorded by first name or nickname. Everything is stored on the teacher's device. No audio
                or video is recorded or uploaded.
              </p>
            </section>
          </>
        )}
      </article>
    </div>
  )
}
