// "How to say it" screen, shown before each level's practice (canvas row 5).
import { ChevronLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { TokWauFace } from '../components/TokWau'
import { MouthFront } from '../components/diagrams/MouthFront'
import { MouthSide } from '../components/diagrams/MouthSide'
import { LEVELS, findItem } from '../content/words'
import { speak } from '../lib/speak'

type Tab = 'side' | 'front' | 'voiced'

const STEPS = [
  'Put your tongue tip out',
  'Touch your top teeth gently',
  'Blow soft wind, like flying a wau',
] as const

const VOICED_TIP = 'For buzzy /ð/ (this, mother), use the same tongue. Touch your throat and feel it buzz!'

export function Learn() {
  const levelId = Number(useParams().level ?? 1)
  const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0]
  // From a scanned cube face: learn, then practise just that word.
  const cubeItem = findItem(useSearchParams()[0].get('word') ?? '')?.item
  const startsVoiced = cubeItem ? cubeItem.sound === 'th-voiced' : level.items.every((i) => i.sound === 'th-voiced')
  const [tab, setTab] = useState<Tab>(startsVoiced ? 'voiced' : 'side')
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [paused, setPaused] = useState(false)

  // Steps light up one after another. Tapping a step pauses the cycle on it.
  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => setStep((s) => ((s % 3) + 1) as 1 | 2 | 3), 2600)
    return () => window.clearInterval(timer)
  }, [paused])

  const chooseStep = (n: 1 | 2 | 3) => {
    setPaused(true)
    setStep(n)
    speak(`Step ${n}. ${STEPS[n - 1]}`)
  }

  const preview = cubeItem ? [cubeItem.text] : level.items.slice(0, 3).map((i) => i.text)
  const extra = cubeItem ? 0 : level.items.length - preview.length
  const pageText = `How to say th. Step 1: ${STEPS[0]}. Step 2: ${STEPS[1]}. Step 3: ${STEPS[2]}. ${VOICED_TIP}`

  const cards = {
    side: {
      good: <MouthSide variant="th" step={step} />,
      bad: <MouthSide variant="t" />,
      goodTitle: 'Do this: /θ/', badTitle: 'Not this: /t/',
      goodWords: 'three, thank', badWords: 'tree, tank',
      goodNote: 'Tip out, air flows', badNote: 'Tip hides, air stops',
    },
    front: {
      good: <MouthFront variant="out" />,
      bad: <MouthFront variant="hidden" />,
      goodTitle: 'Do this: /θ/', badTitle: 'Not this: /t/',
      goodWords: 'thin, thick', badWords: 'tin, tick',
      goodNote: 'See your tongue tip', badNote: 'No tongue showing',
    },
    voiced: {
      good: <MouthSide variant="dh" step={step} />,
      bad: <MouthSide variant="d" />,
      goodTitle: 'Do this: /ð/', badTitle: 'Not this: /d/',
      goodWords: 'they, then', badWords: 'day, den',
      goodNote: 'Tip out and buzz', badNote: 'Tip hides, buzz stops',
    },
  }[tab]

  return (
    <div className="flex min-h-dvh flex-col gap-2.5 px-3.5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(18px,env(safe-area-inset-bottom))]">
      <header className="flex items-center gap-2.5">
        <Link to="/" aria-label="Back to home" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white text-teal-deep">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
        </Link>
        <div className="flex-1">
          <p className="text-[13px] font-bold text-soft">
            {cubeItem ? 'Cube challenge' : `Stop ${level.id}`} · {level.stop} · Learn first
          </p>
          <h1 className="text-2xl font-extrabold leading-tight">How to say "th"</h1>
        </div>
        <ReadAloudButton text={pageText} label="Read this page aloud" tone="deep" />
      </header>

      {/* Tabs */}
      <div role="tablist" aria-label="Picture type" className="flex rounded-2xl bg-[#CDE6E1] p-1">
        {([
          ['side', 'Side view'],
          ['front', 'Front view'],
          ['voiced', '/ð/ vs /d/'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`h-12 flex-1 rounded-xl text-[15px] font-bold transition-colors ${tab === id ? 'bg-teal-deep text-white' : 'text-teal-deep'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Do this / Not this */}
      <div className="grid grid-cols-2 gap-2.5" role="tabpanel">
        <figure className="flex flex-col items-center gap-0.5 rounded-[20px] border-[3px] border-go bg-white p-2.5">
          <figcaption className="self-start text-sm font-extrabold text-go-dark">{cards.goodTitle}</figcaption>
          <div className="flex h-[110px] items-center">{cards.good}</div>
          <p className="self-start text-base font-extrabold">{cards.goodWords}</p>
          <p className="self-start text-[13px] text-soft">{cards.goodNote}</p>
        </figure>
        <figure className="flex flex-col items-center gap-0.5 rounded-[20px] border-[3px] border-wau bg-white p-2.5">
          <figcaption className="self-start text-sm font-extrabold text-[#A3182B]">{cards.badTitle}</figcaption>
          <div className="flex h-[110px] items-center">{cards.bad}</div>
          <p className="self-start text-base font-extrabold">{cards.badWords}</p>
          <p className="self-start text-[13px] text-soft">{cards.badNote}</p>
        </figure>
      </div>

      {/* 3 steps */}
      <section className="flex flex-col gap-1.5 rounded-[20px] bg-white px-3.5 py-3">
        <p className="text-[13px] font-extrabold text-kite-deep">3 STEPS · TAP TO HEAR EACH ONE</p>
        <ol className="flex flex-col gap-1">
          {STEPS.map((text, i) => {
            const n = (i + 1) as 1 | 2 | 3
            const active = step === n
            return (
              <li key={text}>
                <button
                  onClick={() => chooseStep(n)}
                  aria-current={active ? 'step' : undefined}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-[14px] px-2 py-1.5 text-left transition-colors duration-300 ${active ? 'bg-[#FFF3E0]' : ''}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-extrabold transition-colors duration-300 ${active ? 'bg-kite' : 'bg-[#CDE6E1]'}`}
                  >
                    {n}
                  </span>
                  <span className="flex-1 text-base font-bold">{text}</span>
                  {active && n === 1 && <MouthFront variant="out" width={56} label="" />}
                </button>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Tok Wau /ð/ tip */}
      <section className="flex items-center gap-3 rounded-[20px] bg-teal-deep px-3.5 py-2.5 text-white">
        <TokWauFace size={44} />
        <p className="flex-1 text-[15px] leading-snug">
          <b className="text-kite">Tok Wau:</b> {VOICED_TIP}
        </p>
        <ReadAloudButton text={`Tok Wau says: ${VOICED_TIP}`} label="Read Tok Wau's tip aloud" />
      </section>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[13px] font-extrabold text-soft">You will practise:</span>
        {preview.map((w) => (
          <span key={w} className="rounded-full bg-white px-2.5 py-0.5 text-sm font-bold">{w}</span>
        ))}
        {extra > 0 && <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-bold">+{extra} more</span>}
      </div>

      <Link
        to={cubeItem ? `/say/${encodeURIComponent(cubeItem.text)}` : `/practice/${level.id}`}
        className="mt-auto flex h-[58px] items-center justify-center rounded-[18px] bg-kite text-xl font-extrabold text-[#2E1A00] no-underline active:scale-[0.98] transition-transform"
      >
        Start practice
      </Link>
    </div>
  )
}
