// Practice screen (canvas row 5, "Tip Out! · Practice").
// Routes: /practice/:level (a round from a level) and /say/:word (one word, 3 times).
import { ArrowRight, Award, Check, ChevronLeft, Mic, RotateCcw, SkipForward, Users, Volume2, Wind } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CameraMirror } from '../components/CameraMirror'
import { MiniTank } from '../components/MiniTank'
import { THMeter, type MeterReading } from '../components/THMeter'
import { TokWauFace } from '../components/TokWau'
import { MouthSide } from '../components/diagrams/MouthSide'
import {
  BADGES, COINS_CORRECT, COINS_TRYING, STOP_UNLOCKS, WORD_OF_DAY_BONUS, WORD_OF_DAY_TIMES, starsFor,
} from '../content/rewards'
import {
  IPA, LEVELS, MIN_ROUND, NUMBER_PICTURE, STOPS, TRIES_PER_WORD, WORDS_PER_ROUND,
  findItem, windFor, wordOfTheDay, type Level, type PracticeItem,
} from '../content/words'
import { recordAttempt, type AttemptResult } from '../lib/attempts'
import { completeStop, today, useProgress, withStreak } from '../lib/progress'
import { useSchool } from '../lib/school'
import { speak } from '../lib/speak'
import { judge, listen, speechUnavailableReason, type Listener, type ListenFailure } from '../lib/speech'
import { ShowMe } from './ShowMe'
import type { CompleteState } from './StopComplete'

type Feedback =
  | { kind: 'none' }
  | { kind: 'correct' }
  | { kind: 'error'; heard: string }
  | { kind: 'unclear' }
  | { kind: 'no-speech' }
  | { kind: 'friend-retry' }
  | { kind: 'move-on' }

const HOLD_MS = 600

function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** A round: shuffled words, short levels repeated up to MIN_ROUND. */
function buildRound(level: Level): PracticeItem[] {
  const want = Math.min(WORDS_PER_ROUND, Math.max(level.items.length, MIN_ROUND))
  const out: PracticeItem[] = []
  while (out.length < want) out.push(...shuffle(level.items))
  return out.slice(0, want)
}

function tipFor(item: PracticeItem): string {
  return item.sound === 'th-voiced'
    ? 'Tongue tip out between your teeth, then make it buzz.'
    : 'Put your tongue tip out between your teeth and blow soft air.'
}

export function Practice() {
  const params = useParams()
  const single = params.word ? findItem(decodeURIComponent(params.word)) : undefined
  if (params.word && !single) return <Navigate to="/" replace />
  const level = single?.level ?? LEVELS.find((l) => l.id === Number(params.level)) ?? LEVELS[0]
  // key: start a fresh round when the address changes (e.g. Play again)
  return <PracticeRound key={`${level.id}-${params.word ?? ''}`} level={level} single={single?.item} />
}

function PracticeRound({ level, single }: { level: Level; single?: PracticeItem }) {
  const navigate = useNavigate()
  const { progress, update } = useProgress()
  const pupilId = useSchool().school.activePupilId ?? 'guest'

  const [items] = useState(() => (single ? [single, single, single] : buildRound(level)))
  const [index, setIndex] = useState(0)
  const [tryNum, setTryNum] = useState(1)
  const [listening, setListening] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'none' })
  const [reading, setReading] = useState<MeterReading>('idle')
  const [combo, setCombo] = useState(0)
  const [chips, setChips] = useState<{ word: string; ok: boolean }[]>([])
  const [paidTrying, setPaidTrying] = useState(false)
  const [missedThisWord, setMissedThisWord] = useState(false)
  const [session, setSession] = useState({ coins: 0, bestCombo: 0, fixed: 0 })
  const [mode, setMode] = useState<'speech' | 'friend'>(() => (speechUnavailableReason() ? 'friend' : 'speech'))
  const [friendReason, setFriendReason] = useState<string | null>(() => speechUnavailableReason())
  const [showMe, setShowMe] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const listener = useRef<Listener | null>(null)
  const pressStart = useRef(0)
  const badgesSeen = useRef(progress.badges.length)

  const item = items[index]
  const finished = index >= items.length
  // Wind only fills the tank of the stop the pupil is on now.
  const isCurrentStop = level.id === progress.currentStop + 1
  const windStep = windFor(level)
  const tankFull = isCurrentStop && progress.wind >= 100
  const nextStop = STOPS[level.id] ?? 'the finish'
  const wordDone = feedback.kind === 'correct' || feedback.kind === 'move-on'

  // Stop listening if the pupil leaves the screen.
  useEffect(() => () => listener.current?.cancel(), [])

  // Switch to Friend judge automatically when the device goes offline.
  useEffect(() => {
    const goOffline = () => {
      setMode('friend')
      setFriendReason('You are offline, so speech checking is off.')
    }
    window.addEventListener('offline', goOffline)
    return () => window.removeEventListener('offline', goOffline)
  }, [])

  // A small pop-up when a new badge is earned.
  useEffect(() => {
    if (progress.badges.length > badgesSeen.current) {
      const id = progress.badges[progress.badges.length - 1]
      badgesSeen.current = progress.badges.length
      const name = BADGES.find((b) => b.id === id)?.name
      if (name) setToast(`New badge: ${name}!`)
    }
  }, [progress.badges])

  // Pop-ups close by themselves after a few seconds.
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(t)
  }, [toast])

  function save(result: AttemptResult, heard?: string) {
    recordAttempt({ pupilId, pupil: progress.name, level: level.id, word: item.text, result, heard, tryNumber: tryNum })
  }

  function markCorrect(result: AttemptResult) {
    save(result)
    const newCombo = combo + 1
    const isWordOfDay = item.text.toLowerCase() === wordOfTheDay().toLowerCase()
    setReading('correct')
    setFeedback({ kind: 'correct' })
    setCombo(newCombo)
    setChips((c) => [...c, { word: item.text, ok: true }])

    // Word of the day: 3 correct today earns a one-time bonus.
    const wod = progress.wordOfDay.date === today() ? progress.wordOfDay : { date: today(), count: 0, rewarded: false }
    const wodCount = isWordOfDay ? wod.count + 1 : wod.count
    const bonus = isWordOfDay && wodCount >= WORD_OF_DAY_TIMES && !wod.rewarded
    const coins = COINS_CORRECT + (bonus ? WORD_OF_DAY_BONUS : 0)
    update((p) => ({
      ...withStreak(p),
      coins: p.coins + coins,
      totalCorrect: p.totalCorrect + 1,
      bestCombo: Math.max(p.bestCombo, newCombo),
      friendJudged: p.friendJudged + (result === 'friend-correct' ? 1 : 0),
      quest: { ...p.quest, done: Math.min(p.quest.total, p.quest.done + 1) },
      ...(isCurrentStop ? { wind: Math.min(100, p.wind + windStep) } : {}),
      ...(isWordOfDay ? { wordOfDay: { date: wod.date, count: wodCount, rewarded: wod.rewarded || bonus } } : {}),
    }))
    if (bonus) setToast(`Word of the day bonus +${WORD_OF_DAY_BONUS} coins`)
    setSession((s) => ({
      coins: s.coins + coins,
      bestCombo: Math.max(s.bestCombo, newCombo),
      fixed: s.fixed + (missedThisWord ? 1 : 0),
    }))
  }

  function markMiss(result: AttemptResult, fb: Feedback, heard?: string) {
    save(result, heard)
    setCombo(0)
    setMissedThisWord(true)
    const pay = !paidTrying
    setPaidTrying(true)
    update((p) => ({
      ...withStreak(p),
      coins: p.coins + (pay ? COINS_TRYING : 0),
      friendJudged: p.friendJudged + (result === 'friend-retry' ? 1 : 0),
    }))
    if (pay) setSession((s) => ({ ...s, coins: s.coins + COINS_TRYING }))
    if (tryNum >= TRIES_PER_WORD) {
      setFeedback({ kind: 'move-on' })
      setChips((c) => [...c, { word: item.text, ok: false }])
    } else {
      setFeedback(fb)
      setTryNum((n) => n + 1)
    }
  }

  function onHeard(alternatives: string[]) {
    setListening(false)
    const result = judge(alternatives, item)
    if (result.kind === 'correct') return markCorrect('correct')
    if (result.kind === 'error') {
      setReading('error')
      return markMiss('error', { kind: 'error', heard: result.heard }, result.heard)
    }
    setReading('unclear')
    markMiss('unclear', { kind: 'unclear' }, result.heard || undefined)
  }

  function onListenFail(why: ListenFailure) {
    setListening(false)
    if (why === 'no-speech' || why === 'other') {
      setFeedback({ kind: 'no-speech' })
      return
    }
    const reasons: Record<string, string> = {
      'not-allowed': 'The microphone is turned off, so a friend will judge.',
      network: 'Speech checking needs the internet, so a friend will judge.',
      unsupported: 'This browser cannot check speech, so a friend will judge.',
    }
    setMode('friend')
    setFriendReason(reasons[why])
  }

  function startListening() {
    if (listening || wordDone || finished) return
    window.speechSynthesis?.cancel()
    pressStart.current = Date.now()
    setFeedback({ kind: 'none' })
    setReading('idle')
    setListening(true)
    listener.current = listen(onHeard, onListenFail)
  }

  // Hold to speak: letting go after a long press finishes listening.
  // A quick tap keeps listening until the pupil stops talking.
  function releaseMic() {
    if (listening && Date.now() - pressStart.current > HOLD_MS) listener.current?.stop()
  }

  function friendJudge(ok: boolean) {
    if (wordDone) return
    if (ok) markCorrect('friend-correct')
    else markMiss('friend-retry', { kind: 'friend-retry' })
  }

  function nextWord() {
    listener.current?.cancel()
    setListening(false)
    setIndex((i) => i + 1)
    setTryNum(1)
    setPaidTrying(false)
    setMissedThisWord(false)
    setFeedback({ kind: 'none' })
    setReading('idle')
  }

  function skip() {
    save('skipped')
    setCombo(0)
    nextWord()
  }

  /** The tank is full: finish the stop and open the celebration. */
  function fly() {
    listener.current?.cancel()
    const correct = chips.filter((c) => c.ok).length
    const total = chips.length
    const stars = starsFor(correct, total)
    const stopIndex = progress.currentStop
    const before = new Set(progress.badges)
    const unlockSkin = progress.owned.includes(STOP_UNLOCKS[stopIndex]) ? undefined : STOP_UNLOCKS[stopIndex]
    update((p) => completeStop(p, stars))
    // Badges for finishing a stop are added by the store; list the new ones.
    const stopBadge = `stop-${stopIndex + 1}`
    const newBadges = [!before.has(stopBadge) && stopBadge, stars === 3 && !before.has('three-stars') && 'three-stars'].filter(Boolean) as string[]
    const state: CompleteState = {
      stopIndex, stars, coinsEarned: session.coins, correct, total,
      bestCombo: session.bestCombo, fixed: session.fixed, unlockSkin, newBadges,
    }
    navigate('/complete', { state })
  }

  // ---------- Show me ----------
  if (showMe && !finished) {
    return (
      <ShowMe
        item={item}
        heard={feedback.kind === 'error' ? feedback.heard : undefined}
        onClose={() => setShowMe(false)}
      />
    )
  }

  // ---------- Round finished (tank not full yet) ----------
  if (finished) {
    const right = chips.filter((c) => c.ok).length
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-teal-deep px-6 text-center text-white">
        <Wind size={56} className="text-kite" aria-hidden="true" />
        <p className="text-sm font-extrabold text-teal-pale">ROUND COMPLETE</p>
        <p className="text-[44px] font-extrabold leading-none">{right} of {items.length}</p>
        <p className="text-teal-pale">words right · +{session.coins} coins</p>
        {isCurrentStop && (
          <div className="flex items-center gap-3 rounded-[20px] bg-teal-mid px-4 py-3">
            <MiniTank percent={progress.wind} />
            <p className="text-left text-[15px] leading-snug">
              <b className="text-kite">Tok Wau:</b> Wind tank {progress.wind}%. One more round and your wau gets closer to {nextStop}!
            </p>
          </div>
        )}
        <div className="flex w-full max-w-xs flex-col gap-2">
          {single ? (
            <Link to="/scan" className="flex h-14 items-center justify-center rounded-[18px] bg-kite text-lg font-extrabold text-[#2E1A00] no-underline">Roll and scan again</Link>
          ) : (
            <button onClick={() => navigate(0)} className="h-14 rounded-[18px] bg-kite text-lg font-extrabold text-[#2E1A00]">Play again</button>
          )}
          <Link to="/" className="flex h-14 items-center justify-center rounded-[18px] border-2 border-teal-pale text-lg font-bold text-white no-underline">Home</Link>
        </div>
      </div>
    )
  }

  // ---------- Messages ----------
  const partner = item.partner
  const wordsToGo = Math.max(0, Math.ceil((100 - progress.wind) / windStep))
  const tokWau = !isCurrentStop
    ? progress.currentStop > level.id - 1
      ? `Practice round at ${level.stop}. Every right word still earns coins!`
      : `This stop is still ahead. Every right word earns coins!`
    : tankFull
      ? `Wind tank full! Tap Fly to take your wau to ${nextStop}.`
      : `Wind tank ${progress.wind}%! ${wordsToGo} more correct ${wordsToGo === 1 ? 'word' : 'words'} and your wau flies to ${nextStop}.`

  const unit = item.text.includes(' ') ? 'sentence' : 'word'
  const message: { title: string; detail: string; tone: 'go' | 'bad' | 'warn' | 'plain' } = (() => {
    switch (feedback.kind) {
      case 'correct':
        return { title: `Great "${item.text}"!`, detail: `+${COINS_CORRECT} coins${isCurrentStop ? ` · +${windStep}% wind` : ''}`, tone: 'go' }
      case 'error':
        return { title: `I heard "${feedback.heard}"`, detail: tipFor(item), tone: 'bad' }
      case 'unclear':
        return { title: "Let's try again", detail: 'Speak a bit louder and slower.', tone: 'warn' }
      case 'no-speech':
        return { title: "I didn't hear you", detail: 'Hold the button and speak louder.', tone: 'warn' }
      case 'friend-retry':
        return { title: 'Try once more', detail: tipFor(item), tone: 'warn' }
      case 'move-on':
        return { title: 'Good try!', detail: "Let's move on. You can come back to it.", tone: 'plain' }
      default:
        return listening
          ? { title: 'Listening…', detail: `Say "${item.text}"`, tone: 'plain' }
          : mode === 'friend'
            ? { title: 'Friend judge', detail: `Say the ${unit} to a friend. They tap Correct or Try again.`, tone: 'plain' }
            : { title: 'Your turn', detail: `Hold the mic and say the ${unit}.`, tone: 'plain' }
    }
  })()
  const toneClass = { go: 'text-[#B6F0D6]', bad: 'text-[#FFB3BD]', warn: 'text-[#FFD9A0]', plain: 'text-white' }[message.tone]
  const isSentence = item.text.includes(' ')
  const ipa = IPA[item.text.toLowerCase()]
  const picture = NUMBER_PICTURE[item.text.toLowerCase()] ?? 'th'
  const isWordOfDay = single && single.text.toLowerCase() === wordOfTheDay().toLowerCase()
  const title = single ? `${isWordOfDay ? 'Word of the day' : 'Cube challenge'} · ${level.stop}` : `${level.stop} · ${level.name}`

  return (
    <div className="relative flex min-h-dvh flex-col gap-2.5 px-3.5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(14px,env(safe-area-inset-bottom))]">
      {toast && (
        <div role="status" className="toast-in fixed inset-x-0 top-0 z-20 mx-auto flex max-w-[480px] items-center gap-3 bg-kite px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 text-[#2E1A00] shadow-lg">
          <Award size={28} aria-hidden="true" />
          <p className="text-lg font-extrabold">{toast}</p>
        </div>
      )}

      {/* Header: back, level progress, combo */}
      <header className="flex items-center gap-2.5">
        <Link to={single ? '/' : `/learn/${level.id}`} aria-label="Back" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white text-teal-deep">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-soft">{title}</p>
          <div className="mt-1 flex gap-1" role="progressbar" aria-label="Words in this round" aria-valuenow={index} aria-valuemax={items.length}>
            {items.map((it, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full ${i < index ? (chips[i]?.ok === false ? 'bg-wau' : 'bg-go') : i === index ? 'bg-kite' : 'bg-[#CFE3DF]'}`}
                title={it.text}
              />
            ))}
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${combo > 1 ? 'pop-in bg-wau text-white' : 'bg-white text-soft'}`} key={combo}>
          x{combo} combo
        </span>
      </header>

      {/* Mirror + Do this */}
      <div className="grid max-h-[320px] min-h-[200px] flex-1 grid-cols-2 gap-2.5">
        <CameraMirror className="h-full min-h-[200px]" />
        <figure className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-[22px] border-[3px] border-go bg-white p-1.5">
          <figcaption className="text-xs font-extrabold text-go-dark">DO THIS</figcaption>
          <MouthSide variant={item.sound === 'th-voiced' ? 'dh' : 'th'} step={3} width={150} />
          <p className="text-xs font-bold text-soft">{item.sound === 'th-voiced' ? 'Tip out and buzz' : 'Tip out, blow soft air'}</p>
        </figure>
      </div>

      {/* Word card */}
      <section className="flex items-center gap-3 rounded-[22px] bg-white px-4 py-3" aria-live="polite">
        {!isSentence && (
          <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-2xl bg-[#FFE2B8] text-[30px] font-extrabold text-[#8A4A00]">
            {picture}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className={`font-extrabold leading-none ${isSentence ? 'text-2xl leading-tight' : 'text-[34px]'}`}>{item.text}</p>
          <p className="mt-0.5 text-[15px] text-soft">
            {partner && <>not <i className="font-bold text-wau">{partner}</i></>}
            {partner && ipa && ' · '}
            {ipa && <span>/{ipa}/</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => speak(item.text, 0.75)}
          aria-label={`Listen to ${item.text}`}
          className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-teal-light text-teal-deep active:scale-95"
        >
          <Volume2 size={24} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </section>

      {/* TH-meter + feedback + mini tank */}
      <section className="flex items-center gap-2.5 rounded-3xl bg-teal-deep px-3.5 py-3 text-white" aria-live="polite">
        <THMeter reading={reading} errorLabel={partner ?? 'error'} correctLabel={isSentence ? 'clear' : item.text} width={130} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-teal-pale">TH-METER</p>
          <p className={`text-lg font-extrabold leading-tight ${toneClass}`}>{message.title}</p>
          <p className="mt-0.5 text-[13px] leading-snug text-[#FFD9A0]">{message.detail}</p>
        </div>
        <MiniTank percent={isCurrentStop ? progress.wind : 0} />
      </section>

      {/* Today's results */}
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        <span className="text-[13px] font-bold text-soft">Today:</span>
        {chips.length === 0 && <span className="text-[13px] text-soft">your words will show here</span>}
        {chips.slice(-4).map((c, i) => (
          <span
            key={`${c.word}-${i}`}
            className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold ${c.ok ? 'bg-[#E0F6EC] text-go-dark' : 'bg-[#FDE4E7] text-[#A3182B]'}`}
          >
            {c.word.length > 14 ? `${c.word.slice(0, 12)}…` : c.word}
            <span aria-label={c.ok ? 'correct' : 'not yet'}>{c.ok ? '✓' : '✗'}</span>
          </span>
        ))}
      </div>

      {/* Main controls */}
      <div className="flex items-center justify-between gap-2.5">
        <button
          onClick={() => { listener.current?.cancel(); setListening(false); setShowMe(true) }}
          className={`flex h-[54px] flex-1 items-center justify-center rounded-[18px] border-2 bg-white text-[15px] font-bold ${feedback.kind === 'error' ? 'border-wau text-[#A3182B]' : 'border-[#9CC5BE] text-teal-ink'}`}
        >
          Show me
        </button>

        {tankFull ? (
          <button
            onClick={fly}
            className="pop-in flex h-24 w-24 flex-col items-center justify-center rounded-full border-[7px] border-[#FFD9A0] bg-wau text-base font-extrabold text-white active:scale-95"
          >
            <Wind size={30} strokeWidth={2.6} aria-hidden="true" />
            Fly!
          </button>
        ) : wordDone ? (
          <button
            onClick={nextWord}
            aria-label="Next word"
            className="flex h-24 w-24 items-center justify-center rounded-full border-[7px] border-[#BFF0DA] bg-go text-white active:scale-95"
          >
            <ArrowRight size={40} strokeWidth={2.6} aria-hidden="true" />
          </button>
        ) : mode === 'speech' ? (
          <button
            onPointerDown={(e) => { e.preventDefault(); startListening() }}
            onPointerUp={releaseMic}
            onPointerLeave={releaseMic}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startListening() } }}
            onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') releaseMic() }}
            aria-label={listening ? 'Listening. Let go when you finish.' : 'Hold to speak'}
            className={`flex h-24 w-24 touch-none select-none items-center justify-center rounded-full border-[7px] text-teal-ink transition-colors ${listening ? 'listening border-[#FFB3BD] bg-wau text-white' : 'border-[#FFD9A0] bg-kite'}`}
          >
            <Mic size={40} strokeWidth={2.2} aria-hidden="true" />
          </button>
        ) : (
          <button
            onClick={() => friendJudge(true)}
            className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-[7px] border-[#BFF0DA] bg-go text-sm font-extrabold text-white active:scale-95"
          >
            <Check size={34} strokeWidth={3} aria-hidden="true" />
            Correct
          </button>
        )}

        {mode === 'speech' ? (
          <button
            onClick={() => { listener.current?.cancel(); setListening(false); setMode('friend'); setFriendReason(null) }}
            className="flex h-[54px] flex-1 items-center justify-center gap-1.5 rounded-[18px] border-2 border-[#9CC5BE] bg-white text-[15px] font-bold"
          >
            <Users size={18} aria-hidden="true" /> Friend judge
          </button>
        ) : (
          <button
            onClick={() => friendJudge(false)}
            disabled={wordDone}
            className="flex h-[54px] flex-1 items-center justify-center gap-1.5 rounded-[18px] border-2 border-[#9CC5BE] bg-white text-[15px] font-bold disabled:opacity-50"
          >
            <RotateCcw size={18} aria-hidden="true" /> Try again
          </button>
        )}
      </div>

      {/* Try counter, Skip, mode switch */}
      <div className="flex items-center justify-between text-sm font-bold text-soft">
        <span>Try {Math.min(tryNum, TRIES_PER_WORD)} of {TRIES_PER_WORD}</span>
        {mode === 'friend' && !speechUnavailableReason() && (
          <button onClick={() => { setMode('speech'); setFriendReason(null) }} className="flex min-h-12 items-center gap-1 px-2 text-teal-deep">
            <Mic size={16} aria-hidden="true" /> Use mic
          </button>
        )}
        <button onClick={skip} disabled={wordDone} className="flex min-h-12 items-center gap-1 px-2 text-teal-deep disabled:opacity-40">
          Skip <SkipForward size={16} aria-hidden="true" />
        </button>
      </div>
      {friendReason && <p className="-mt-2 text-center text-[13px] font-bold text-kite-deep">{friendReason}</p>}

      {/* Tok Wau */}
      <section className="flex items-center gap-2.5 rounded-[18px] bg-white px-3 py-2.5">
        <TokWauFace size={40} />
        <p className="flex-1 text-sm leading-snug"><b className="text-wau">Tok Wau:</b> {tokWau}</p>
      </section>
    </div>
  )
}
