// Pupil home screen (canvas row 5, "Tip Out! · Home with wind tank").
import { Coins, Flame, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { BottomNav } from '../components/BottomNav'
import { KiteTrail } from '../components/KiteTrail'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { TokWauFace } from '../components/TokWau'
import { WindTank } from '../components/WindTank'
import { STOPS, WIND_PER_CORRECT, tipOfTheDay, wordOfTheDay } from '../content/words'
import { levelNumber, useProgress } from '../lib/progress'

export function Home() {
  const { progress } = useProgress()
  const word = wordOfTheDay()
  const tip = tipOfTheDay()
  const nextStop = STOPS[Math.min(progress.currentStop + 1, STOPS.length - 1)]
  const wordsToGo = Math.max(0, Math.ceil((100 - progress.wind) / WIND_PER_CORRECT))
  const questPct = Math.round((progress.quest.done / progress.quest.total) * 100)

  return (
    <div className="flex min-h-dvh flex-col">
      {/* ---------- Teal header ---------- */}
      <header className="flex flex-col gap-3 rounded-b-[28px] bg-teal-deep px-4 pt-[max(16px,env(safe-area-inset-top))] pb-3.5 text-white">
        <div className="flex items-center gap-3">
          <Link
            to="/avatar"
            aria-label="Change my avatar"
            className="block h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full border-[3px] border-kite"
          >
            <Avatar look={progress.avatar} size={54} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[22px] font-extrabold leading-tight">{progress.name}</p>
            <p className="text-sm text-teal-pale">Wau Pilot · Level {levelNumber(progress)}</p>
          </div>
          <div className="flex flex-col items-end gap-1 text-sm font-bold">
            <span className="flex items-center gap-1 rounded-full bg-kite px-2.5 py-0.5 text-[#3A2200]">
              <Coins size={14} strokeWidth={2.5} aria-hidden="true" />
              {progress.coins} coins
            </span>
            <span className="flex items-center gap-1 rounded-full bg-wau px-2.5 py-0.5 text-white">
              <Flame size={14} strokeWidth={2.5} aria-hidden="true" />
              {progress.streakDays}-day streak
            </span>
          </div>
        </div>

        {/* Wind tank card */}
        <section aria-label="Wind power" className="flex items-stretch gap-3.5 rounded-[22px] bg-teal-mid px-3.5 py-3">
          <WindTank percent={progress.wind} />
          <div className="flex flex-1 flex-col gap-1">
            <p className="text-[13px] font-bold text-teal-pale">WIND POWER · KUASA ANGIN</p>
            <p className="text-[40px] font-extrabold leading-none text-kite">{progress.wind}%</p>
            <p className="text-[15px] leading-snug text-teal-light">
              Every correct "th" adds wind. Full tank and your wau flies to{' '}
              <b className="text-[#FFD9A0]">{nextStop}</b>!
            </p>
            <span className="mt-0.5 self-start rounded-full bg-teal-pale px-2 text-xs font-bold text-teal-ink">
              {wordsToGo} {wordsToGo === 1 ? 'word' : 'words'} to go
            </span>
            <Link
              to="/practise"
              className="mt-auto flex h-12 items-center justify-center rounded-[14px] bg-kite text-lg font-extrabold text-[#2E1A00] no-underline active:scale-[0.98] transition-transform"
            >
              Add wind
            </Link>
          </div>
        </section>
      </header>

      <main className="flex flex-col gap-3 px-3.5 pt-3 pb-4">
        {/* Today's quest + Scan cube */}
        <section className="flex items-center gap-3 rounded-[20px] bg-white py-2.5 pr-2.5 pl-3.5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-kite-deep">TODAY'S QUEST</p>
            <p className="text-[17px] font-bold leading-tight">{progress.quest.label}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <div
                className="h-2.5 flex-1 rounded-full bg-teal-light"
                role="progressbar"
                aria-valuenow={progress.quest.done}
                aria-valuemin={0}
                aria-valuemax={progress.quest.total}
                aria-label="Quest progress"
              >
                <div className="h-2.5 rounded-full bg-go" style={{ width: `${questPct}%` }} />
              </div>
              <span className="text-base font-extrabold text-go-dark">
                {progress.quest.done}/{progress.quest.total}
              </span>
            </div>
          </div>
          <Link
            to="/scan"
            className="flex h-[60px] w-[64px] shrink-0 flex-col items-center justify-center rounded-2xl bg-teal-deep text-xs font-bold text-white no-underline active:scale-95 transition-transform"
          >
            <ScanLine size={26} strokeWidth={2.2} aria-hidden="true" />
            Scan cube
          </Link>
        </section>

        {/* Kite trail */}
        <section aria-labelledby="trail-title">
          <div className="mb-1.5 flex items-baseline justify-between">
            <h2 id="trail-title" className="text-lg font-extrabold">Kite trail across Malaysia</h2>
            <p className="text-[13px] font-bold text-soft">
              Stop {progress.currentStop + 1} of {STOPS.length}
            </p>
          </div>
          <KiteTrail stars={progress.stars} currentStop={progress.currentStop} />
        </section>

        {/* Word of the day */}
        <section className="flex items-center gap-3 rounded-[20px] border-2 border-kite bg-white px-3.5 py-2">
          <div className="flex-1">
            <p className="text-xs font-extrabold text-kite-deep">WORD OF THE DAY</p>
            <p className="text-[26px] font-extrabold leading-tight">{word}</p>
            <p className="text-[13px] text-soft">Say it 3 times for 20 bonus coins</p>
          </div>
          <ReadAloudButton text={word} label={`Listen to ${word}`} size="lg" tone="deep" />
        </section>

        {/* Tok Wau tip */}
        <section className="flex items-center gap-3 rounded-[20px] bg-teal-deep px-3.5 py-2.5 text-white">
          <TokWauFace />
          <p className="flex-1 text-[15px] leading-snug">
            <b className="text-kite">Tok Wau:</b> {tip}
          </p>
          <ReadAloudButton text={`Tok Wau says: ${tip}`} label="Read Tok Wau's tip aloud" />
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
