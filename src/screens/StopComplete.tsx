// Stop complete celebration (canvas row 5, "Tip Out! · Stop complete").
import { Star } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { WauKite } from '../components/WauKite'
import { BADGES, KITE_SKINS } from '../content/rewards'
import { LEVELS, STOPS } from '../content/words'
import { useProgress } from '../lib/progress'
import { speak } from '../lib/speak'

export interface CompleteState {
  stopIndex: number
  stars: number
  coinsEarned: number
  correct: number
  total: number
  bestCombo: number
  /** Words the pupil got wrong first, then fixed */
  fixed: number
  unlockSkin?: string
  newBadges: string[]
}

/** Simple scenery for each place on the trail. */
function Scenery({ place }: { place: string }) {
  switch (place) {
    case 'Kampung':
      return (
        <g>
          <path d="M70 200 L100 176 L130 200z" fill="#8A4A00" />
          <rect x="76" y="200" width="48" height="28" fill="#C98B5E" />
          <path d="M80 228 v18 M120 228 v18" stroke="#6B3A10" strokeWidth="4" />
        </g>
      )
    case 'Sawah':
      return (
        <g stroke="#7FD36A" strokeWidth="4" strokeLinecap="round">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${10 + i * 8} ${238 + i * 10} Q180 ${222 + i * 10} ${350 - i * 8} ${236 + i * 10}`} fill="none" />
          ))}
        </g>
      )
    case 'Pantai':
      return (
        <g>
          <rect x="0" y="236" width="358" height="64" fill="#2F8FD6" />
          <path d="M0 240 Q30 232 60 240 T120 240 T180 240 T240 240 T300 240 T360 240" stroke="#FFFFFF" strokeWidth="3" fill="none" />
          <path d="M268 236 Q272 196 262 170" stroke="#8A4A00" strokeWidth="6" fill="none" />
          <path d="M262 170 q-24 -6 -34 8 M262 170 q22 -10 34 4 M262 170 q-6 -20 -24 -22 M262 170 q10 -20 28 -18" stroke="#2A9A6C" strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
      )
    case 'Bukit':
      return <path d="M150 240 L230 140 L310 240z" fill="#2A9A6C" />
    default: // Menara
      return (
        <g fill="#5E6A99">
          <rect x="262" y="110" width="8" height="130" />
          <ellipse cx="266" cy="120" rx="16" ry="12" />
          <path d="M266 70 v40" stroke="#5E6A99" strokeWidth="3" />
          <rect x="246" y="230" width="40" height="12" />
        </g>
      )
  }
}

const CONFETTI_COLOURS = ['#F6A13A', '#D7263D', '#3DBE8B', '#FFD23F', '#FFFFFF', '#2F6FD6']

export function StopComplete() {
  const { progress } = useProgress()
  const state = useLocation().state as CompleteState | null

  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        delay: `${(i % 7) * 0.18}s`,
        colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
      })),
    [],
  )

  const finishedJourney = state ? state.stopIndex >= STOPS.length - 1 : false
  const place = state ? (finishedJourney ? STOPS[STOPS.length - 1] : STOPS[state.stopIndex + 1]) : ''
  const headline = finishedJourney ? 'Journey complete!' : `Your wau flies to ${place}!`
  const tok =
    state && state.fixed > 0
      ? `Hebat! You fixed ${state.fixed} tricky ${state.fixed === 1 ? 'word' : 'words'} today.`
      : `Hebat! ${state?.correct ?? 0} words said right. Your wau is flying high!`

  useEffect(() => {
    if (state) speak(`${headline} ${tok}`)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!state) return <Navigate to="/" replace />

  const level = LEVELS[state.stopIndex]
  const skin = KITE_SKINS.find((k) => k.id === state.unlockSkin)
  const badgeNames = state.newBadges.map((id) => BADGES.find((b) => b.id === id)?.name).filter(Boolean)

  return (
    <div className="flex min-h-dvh flex-col gap-3 bg-teal-deep px-4 pt-[max(18px,env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))] text-white">
      {/* Scene */}
      <div className="relative h-[300px] shrink-0 overflow-hidden rounded-[28px] bg-[#8ED1E6]">
        <svg viewBox="0 0 358 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="300" cy="56" r="30" fill="#FFD23F" />
          <path d="M40 70 Q60 58 80 70 Q100 58 120 70" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M210 120 Q226 110 242 120 Q258 110 274 120" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M0 230 Q90 150 180 220 Q260 160 358 210 V300 H0z" fill="#3DBE8B" />
          <Scenery place={place} />
          <path d="M0 262 Q120 220 240 258 Q300 240 358 252 V300 H0z" fill="#2A9A6C" />
          {/* kite string down to the pilot */}
          <path d="M179 118 Q150 170 176 200 Q196 226 172 256" stroke="#FFFFFF" strokeWidth="2.5" fill="none" className="kite-rise" />
        </svg>
        <div className="kite-rise absolute top-[36px] left-1/2 -translate-x-1/2">
          <WauKite width={92} skin={progress.kiteSkin} label={`Your ${KITE_SKINS.find((k) => k.id === progress.kiteSkin)?.name ?? 'wau'} flying over ${place}`} />
        </div>
        <div className="absolute bottom-[14px] left-[calc(50%-34px)] rounded-full">
          <Avatar look={progress.avatar} size={58} title="You, the Wau Pilot" />
        </div>
        <span className="absolute top-3 left-3.5 rounded-full bg-white px-3 py-0.5 text-sm font-extrabold text-teal-deep">Wind tank 100%</span>
        <div aria-hidden="true">
          {pieces.map((p, i) => (
            <span key={i} className="confetti" style={{ left: p.left, animationDelay: p.delay, background: p.colour }} />
          ))}
        </div>
      </div>

      <div className="text-center">
        <p className="text-[15px] font-bold text-teal-pale">
          STOP {state.stopIndex + 1} · {STOPS[state.stopIndex].toUpperCase()} COMPLETE
        </p>
        <h1 className="text-[32px] font-extrabold leading-tight">{headline}</h1>
      </div>

      <div className="flex items-end justify-center gap-2.5" role="img" aria-label={`${state.stars} of 3 stars`}>
        {[0, 1, 2].map((i) => (
          <Star
            key={i}
            size={i === 1 ? 64 : 52}
            strokeWidth={0}
            fill={i < state.stars ? '#FFD23F' : '#2B8A9C'}
            className="star-pop"
            style={{ animationDelay: `${0.5 + i * 0.25}s` }}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-[18px] bg-teal-mid px-1 py-2.5">
          <p className="text-[26px] font-extrabold text-kite">+{state.coinsEarned}</p>
          <p className="text-[13px] text-teal-pale">coins</p>
        </div>
        <div className="rounded-[18px] bg-teal-mid px-1 py-2.5">
          <p className="text-[26px] font-extrabold text-go">{state.correct}/{state.total}</p>
          <p className="text-[13px] text-teal-pale">{level?.name.toLowerCase() ?? 'words'}</p>
        </div>
        <div className="rounded-[18px] bg-teal-mid px-1 py-2.5">
          <p className="text-[26px] font-extrabold">x{state.bestCombo}</p>
          <p className="text-[13px] text-teal-pale">best combo</p>
        </div>
      </div>

      {(skin || badgeNames.length > 0) && (
        <div className="flex items-center gap-3 rounded-[20px] bg-kite px-3.5 py-2.5 text-[#2E1A00]">
          {skin && <WauKite width={46} skin={skin.id} />}
          <div className="flex-1">
            <p className="text-[13px] font-extrabold">NEW UNLOCK</p>
            <p className="text-lg font-extrabold leading-tight">
              {[skin && `${skin.name} kite skin`, ...badgeNames.map((n) => `${n} badge`)].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-[18px] bg-teal-mid px-3.5 py-2.5 text-[15px] leading-snug">
        <p className="flex-1"><b className="text-kite">Tok Wau:</b> {tok}</p>
        <ReadAloudButton text={`Tok Wau says: ${tok}`} label="Read Tok Wau's message aloud" tone="deep" />
      </div>

      <div className="mt-auto flex gap-2.5">
        <Link
          to={`/practice/${state.stopIndex + 1}`}
          className="flex h-14 flex-1 items-center justify-center rounded-[18px] border-2 border-teal-pale text-[17px] font-bold text-white no-underline"
        >
          Play again
        </Link>
        <Link
          to={finishedJourney ? '/' : `/learn/${state.stopIndex + 2}`}
          className="flex h-14 flex-[2] items-center justify-center rounded-[18px] bg-kite text-[19px] font-extrabold text-[#2E1A00] no-underline"
        >
          {finishedJourney ? 'Home' : `Next stop: ${STOPS[state.stopIndex + 1]}`}
        </Link>
      </div>
    </div>
  )
}
