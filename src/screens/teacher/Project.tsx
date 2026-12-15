// "Project to class": a big, bright view for the projector.
// It shows pre vs post, the class kite race and the trickiest words.
import { ChevronLeft, Maximize } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { ReadAloudButton } from '../../components/ReadAloudButton'
import { WauKite } from '../../components/WauKite'
import { STOPS } from '../../content/words'
import { FRESH_PROGRESS } from '../../lib/progress'
import { pct } from '../../lib/stats'
import { useClassSummary } from '../../lib/useClassSummary'

export function Project() {
  const { classId } = useParams()
  const { cls, summary } = useClassSummary(classId)
  if (!cls) return <Navigate to="/teacher" replace />

  const goFull = () => document.documentElement.requestFullscreen?.().catch(() => {})
  const places = [...STOPS, 'Finished']

  return (
    <div className="flex min-h-dvh flex-col gap-5 bg-teal-deep p-5 text-white lg:p-8">
      <header className="flex items-center gap-3">
        <Link to={`/teacher/${cls.id}`} aria-label="Back to dashboard" className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-mid text-white">
          <ChevronLeft size={26} aria-hidden="true" />
        </Link>
        <WauKite width={54} />
        <div className="flex-1">
          <h1 className="text-[34px] font-extrabold leading-none">{cls.name}: our kite journey</h1>
          <p className="text-lg text-teal-pale">Tip out, blow, and take off!{cls.sample ? ' · SAMPLE DATA' : ''}</p>
        </div>
        <button onClick={goFull} className="flex h-12 items-center gap-2 rounded-xl bg-teal-mid px-4 font-bold">
          <Maximize size={20} aria-hidden="true" /> Full screen
        </button>
      </header>

      {!summary ? (
        <p className="text-xl">Loading…</p>
      ) : (
        <>
          <section className="grid gap-5 lg:grid-cols-[2fr_3fr]">
            {/* Pre vs post */}
            <div className="flex flex-col rounded-[28px] bg-teal-mid p-5">
              <h2 className="text-2xl font-extrabold">Our "th" score</h2>
              <div className="mt-3 flex flex-1 items-end justify-center gap-10" role="img"
                aria-label={`Before practice ${pct(summary.pairedPre ?? summary.preAverage)}, after practice ${pct(summary.pairedPost ?? summary.postAverage)}`}>
                {[
                  { label: 'Before', value: summary.pairedCount ? summary.pairedPre : summary.preAverage, colour: 'bg-[#9CC5BE]' },
                  { label: 'After', value: summary.pairedCount ? summary.pairedPost : summary.postAverage, colour: 'bg-kite' },
                ].map((b) => (
                  <div key={b.label} className="flex w-28 flex-col items-center">
                    <p className="text-[44px] font-extrabold leading-none">{pct(b.value)}</p>
                    <div className="mt-2 flex h-56 w-full items-end rounded-2xl bg-teal-deep/50">
                      <div className={`w-full rounded-2xl ${b.colour} transition-all duration-700`} style={{ height: `${Math.max(3, (b.value ?? 0) * 100)}%` }} />
                    </div>
                    <p className="mt-1 text-xl font-bold">{b.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-center text-teal-pale">
                {summary.pairedCount
                  ? `${summary.pairedCount} pilots did both tests.`
                  : 'Run the post-test to see the change.'}
              </p>
            </div>

            {/* Kite race */}
            <div className="rounded-[28px] bg-teal-mid p-5">
              <h2 className="text-2xl font-extrabold">Kite race across Malaysia</h2>
              <ol className="mt-3 grid grid-cols-6 gap-2">
                {places.map((place, i) => {
                  const here = summary.pupils.filter((s) => Math.min(s.currentStop, STOPS.length) === i)
                  return (
                    <li key={place} className="flex flex-col items-center">
                      <div className="flex min-h-48 w-full flex-wrap content-end justify-center gap-1 rounded-2xl bg-teal-deep/50 p-1.5">
                        {here.map((s) => (
                          <div key={s.pupil.id} className="flex w-[58px] flex-col items-center">
                            <Avatar look={(s.progress ?? FRESH_PROGRESS).avatar} size={48} />
                            <span className="w-full truncate text-center text-xs font-bold">{s.pupil.name}</span>
                          </div>
                        ))}
                      </div>
                      <p className={`mt-1 rounded-full px-2 text-center text-[15px] font-extrabold ${i === STOPS.length ? 'bg-kite text-[#2E1A00]' : ''}`}>{place}</p>
                    </li>
                  )
                })}
              </ol>
            </div>
          </section>

          {/* Tricky words */}
          <section className="rounded-[28px] bg-white p-5 text-teal-ink">
            <h2 className="text-2xl font-extrabold">Let's practise these together</h2>
            {summary.tricky.length === 0 ? (
              <p className="mt-2 text-lg text-soft">Keep practising. Tricky words will show here.</p>
            ) : (
              <ul className="mt-3 grid gap-3 md:grid-cols-3">
                {summary.tricky.slice(0, 3).map((w) => (
                  <li key={w.word} className="flex items-center gap-3 rounded-[22px] border-4 border-kite px-4 py-3">
                    <div className="flex-1">
                      <p className="text-[42px] font-extrabold leading-none">{w.word}</p>
                      {w.mostHeardAs && <p className="text-lg font-bold text-wau">not "{w.mostHeardAs}"</p>}
                    </div>
                    <ReadAloudButton text={w.word} label={`Listen to ${w.word}`} size="lg" tone="deep" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
