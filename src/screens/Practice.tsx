// Practice screen (canvas row 5, "Tip Out! · Practice").
import { ArrowRight, Check, ChevronLeft, Mic, RotateCcw, SkipForward, Users, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CameraMirror } from '../components/CameraMirror'
import { MiniTank } from '../components/MiniTank'
import { THMeter, type MeterReading } from '../components/THMeter'
import { TokWauFace } from '../components/TokWau'
import { MouthSide } from '../components/diagrams/MouthSide'
import {
  IPA, LEVELS, NUMBER_PICTURE, STOPS, TRIES_PER_WORD, WIND_PER_CORRECT, WORDS_PER_ROUND,
  type PracticeItem,
} from '../content/words'
import { recordAttempt, type AttemptResult } from '../lib/attempts'
import { useProgress } from '../lib/progress'
import { speak } from '../lib/speak'
import { judge, listen, speechUnavailableReason, type Listener, type ListenFailure } from '../lib/speech'

type Feedback =
  | { kind: 'none' }
  | { kind: 'correct' }
  | { kind: 'error'; heard: string }
  | { kind: 'unclear' }
  | { kind: 'no-speech' }
  | { kind: 'friend-retry' }
  | { kind: 'move-on' }

const COINS_CORRECT = 10
const COINS_TRYING = 2
const HOLD_MS = 600

function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function tipFor(item: PracticeItem): string {
  return item.sound === 'th-voiced'
    ? 'Tongue tip out between your teeth, then make it buzz.'
    : 'Put your tongue tip out between your teeth and blow soft air.'
}

export function Practice() {
  const navigate = useNavigate()
  const levelId = Number(useParams().level ?? 1)
  const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0]
  const { progress, update } = useProgress()

  const [items] = useState(() => shuffle(level.items).slice(0, WORDS_PER_ROUND))
  const [index, setIndex] = useState(0)
  const [tryNum, setTryNum] = useState(1)
  const [listening, setListening] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'none' })
  const [reading, setReading] = useState<MeterReading>('idle')
  const [combo, setCombo] = useState(0)
  const [chips, setChips] = useState<{ word: string; ok: boolean }[]>([])
  const [paidTrying, setPaidTrying] = useState(false)
  const [mode, setMode] = useState<'speech' | 'friend'>(() => (speechUnavailableReason() ? 'friend' : 'speech'))
  const [friendReason, setFriendReason] = useState<string | null>(() => speechUnavailableReason())

  const listener = useRef<Listener | null>(null)
  const pressStart = useRef(0)

  const item = items[index]
  const finished = index >= items.length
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

  function save(result: AttemptResult, heard?: string) {
    recordAttempt({ pupil: progress.name, level: level.id, word: item.text, result, heard, tryNumber: tryNum })
  }

  function markCorrect(result: AttemptResult) {
    save(result)
    setReading('correct')
    setFeedback({ kind: 'correct' })
    setCombo((c) => c + 1)
    setChips((c) => [...c, { word: item.text, ok: true }])
    update({ coins: progress.coins + COINS_CORRECT, wind: Math.min(100, progress.wind + WIND_PER_CORRECT) })
  }

  function markMiss(result: AttemptResult, fb: Feedback, heard?: string) {
    save(result, heard)
    setCombo(0)
    if (!paidTrying) {
      setPaidTrying(true)
      update({ coins: progress.coins + COINS_TRYING })
    }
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
    setFeedback({ kind: 'none' })
    setReading('idle')
  }

  function skip() {
    save('skipped')
    setCombo(0)
    nextWord()
  }

  // ---------- Round finished ----------
  if (finished) {
    const right = chips.filter((c) => c.ok).length
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm font-extrabold text-kite-deep">ROUND COMPLETE</p>
        <p className="text-[40px] font-extrabold leading-none">{right} of {items.length}</p>
        <p className="text-soft">words correct · wind tank {progress.wind}%</p>
        <p className="max-w-xs text-sm text-soft">The full Stop complete celebration arrives in phase 3.</p>
        <div className="flex w-full max-w-xs flex-col gap-2">
          <button onClick={() => navigate(0)} className="h-14 rounded-[18px] bg-kite text-lg font-extrabold text-[#2E1A00]">Play again</button>
          <Link to="/" className="flex h-14 items-center justify-center rounded-[18px] bg-white text-lg font-bold text-teal-ink no-underline">Home</Link>
        </div>
      </div>
    )
  }

  // ---------- Messages ----------
  const partner = item.partner
  const wordsToGo = Math.max(0, Math.ceil((100 - progress.wind) / WIND_PER_CORRECT))
  const tokWau =
    progress.wind >= 100
      ? `Wind tank full! Your wau is ready to fly to ${nextStop}.`
      : `Wind tank ${progress.wind}%! ${wordsToGo} more correct ${wordsToGo === 1 ? 'word' : 'words'} and your wau flies to ${nextStop}.`

  const message: { title: string; detail: string; tone: 'go' | 'bad' | 'warn' | 'plain' } = (() => {
    switch (feedback.kind) {
      case 'correct':
        return { title: `Great "${item.text}"!`, detail: `+${COINS_CORRECT} coins · +${WIND_PER_CORRECT}% wind`, tone: 'go' }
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
            ? { title: 'Friend judge', detail: 'Say the word to a friend. They tap Correct or Try again.', tone: 'plain' }
            : { title: 'Your turn', detail: 'Hold the mic and say the word.', tone: 'plain' }
    }
  })()
  const toneClass = { go: 'text-[#B6F0D6]', bad: 'text-[#FFB3BD]', warn: 'text-[#FFD9A0]', plain: 'text-white' }[message.tone]
  const isSentence = item.text.includes(' ')
  const ipa = IPA[item.text.toLowerCase()]
  const picture = NUMBER_PICTURE[item.text.toLowerCase()] ?? 'th'

  return (
    <div className="flex min-h-dvh flex-col gap-2.5 px-3.5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(14px,env(safe-area-inset-bottom))]">
      {/* Header: back, level progress, combo */}
      <header className="flex items-center gap-2.5">
        <Link to={`/learn/${level.id}`} aria-label="Back to how to say it" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white text-teal-deep">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
        </Link>
        <div className="flex-1">
          <p className="text-sm font-bold text-soft">{level.stop} · {level.name}</p>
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
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${combo > 1 ? 'bg-wau text-white pop-in' : 'bg-white text-soft'}`} key={combo}>
          x{combo} combo
        </span>
      </header>

      {/* Mirror + Do this */}
      <div className="grid min-h-[200px] max-h-[320px] flex-1 grid-cols-2 gap-2.5">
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
        <MiniTank percent={progress.wind} />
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
        <Link
          to={`/show-me/${level.id}/${encodeURIComponent(item.text)}`}
          className={`flex h-[54px] flex-1 items-center justify-center rounded-[18px] border-2 bg-white text-[15px] font-bold no-underline ${feedback.kind === 'error' ? 'border-wau text-[#A3182B]' : 'border-[#9CC5BE] text-teal-ink'}`}
        >
          Show me
        </Link>

        {wordDone ? (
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
