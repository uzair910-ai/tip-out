// "Show me" (restyled in the Tip Out! look). Shown inside Practice after a
// mistake: the wrong tongue position faded, an arrow to the right one, a
// one-line instruction, and the live mirror to copy it.
import { ChevronLeft } from 'lucide-react'
import { CameraMirror } from '../components/CameraMirror'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { MouthSide } from '../components/diagrams/MouthSide'
import type { PracticeItem } from '../content/words'

interface Props {
  item: PracticeItem
  /** What the speech check heard, e.g. "tree" (if it heard the twin word) */
  heard?: string
  onClose: () => void
}

export function ShowMe({ item, heard, onClose }: Props) {
  const voiced = item.sound === 'th-voiced'
  const wrongSound = voiced ? '/d/' : '/t/'
  const rightSound = voiced ? '/ð/' : '/θ/'
  const instruction = voiced
    ? 'Slide your tongue forward until the tip peeks out, then make it buzz. Watch the mirror, then try again.'
    : 'Slide your tongue forward until the tip peeks out, then blow soft air. Watch the mirror, then try again.'

  return (
    <div className="flex min-h-dvh flex-col gap-3 px-3.5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(18px,env(safe-area-inset-bottom))]">
      <header className="flex items-center gap-2.5">
        <button onClick={onClose} aria-label="Back to practice" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white text-teal-deep">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
        </button>
        <div className="flex-1">
          <p className="text-[13px] font-bold text-soft">Show me</p>
          <h1 className="text-2xl font-extrabold leading-tight">{item.text}</h1>
        </div>
      </header>

      <section className="flex flex-col gap-1 rounded-3xl bg-white p-4">
        <p className="text-sm font-extrabold text-[#A3182B]">
          What you did: {wrongSound}
          {heard ? ` · "${heard}"` : ''}
        </p>
        <div className="flex justify-center">
          <MouthSide
            variant={voiced ? 'dh' : 'th'}
            step={3}
            ghost
            width={260}
            label={`Your tongue tip was hidden behind your teeth (faded). The arrow moves it forward, between your teeth, for ${rightSound}.`}
          />
        </div>
        <p className="text-right text-sm font-extrabold text-go-dark">
          Move it here: {rightSound} · "{item.text}"
        </p>
      </section>

      <section className="flex items-center gap-3 rounded-[20px] bg-[#E0F6EC] px-4 py-3">
        <p className="flex-1 text-base leading-snug text-[#0E5634]">{instruction}</p>
        <ReadAloudButton text={instruction} label="Read the instruction aloud" tone="deep" />
      </section>

      <CameraMirror className="min-h-[170px] flex-1" />

      <button
        onClick={onClose}
        className="flex h-14 items-center justify-center rounded-[18px] bg-kite text-xl font-extrabold text-[#2E1A00] active:scale-[0.98]"
      >
        Try again
      </button>
    </div>
  )
}
