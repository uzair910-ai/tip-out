// Speech check using the browser's Web Speech API.
//
// Honest note: browser speech recognition hears WORDS, not sounds. It guesses
// which word you said. If it guesses "tree" when the target is "three", that
// is a good sign the "th" became "t". It can be less accurate with Malaysian
// accents, and in Chrome it usually needs the internet. When it can't work,
// the app switches to Friend judge mode.

import type { PracticeItem } from '../content/words'

export type SpeechResult =
  | { kind: 'correct'; heard: string }
  | { kind: 'error'; heard: string } // heard the minimal-pair partner, e.g. "tree"
  | { kind: 'unclear'; heard: string } // heard something else, or nothing

// ---- Minimal type definitions (not every TypeScript version includes them) ----
interface RecognitionAlternative { transcript: string; confidence: number }
interface RecognitionResultList { length: number; [i: number]: { length: number; [j: number]: RecognitionAlternative } }
interface RecognitionEvent { results: RecognitionResultList }
interface RecognitionErrorEvent { error: string }
interface Recognition {
  lang: string
  maxAlternatives: number
  interimResults: boolean
  continuous: boolean
  onresult: ((e: RecognitionEvent) => void) | null
  onerror: ((e: RecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognitionCtor = new () => Recognition

function getCtor(): RecognitionCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

/** Why speech checking can't be used right now (or null if it can). */
export function speechUnavailableReason(): string | null {
  if (!getCtor()) return 'This browser cannot check speech.'
  if (!navigator.onLine) return 'You are offline, so speech checking is off.'
  return null
}

// ---- Normalising what the browser heard ----
const NUMBER_WORDS: Record<string, string> = {
  '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five',
  '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten',
  '13': 'thirteen', '30': 'thirty', '1000': 'thousand', '1st': 'first', '3rd': 'third',
}

/** Lower case, no punctuation, digits written as words ("3" -> "three"). */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, '') // brother's -> brothers
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => NUMBER_WORDS[w] ?? w)
    .join(' ')
}

/** True if `phrase` appears in `text` as whole words. */
function containsPhrase(text: string, phrase: string): boolean {
  if (!phrase) return false
  return ` ${text} `.includes(` ${phrase} `)
}

/** Decide correct / specific error / unclear from all the browser's guesses. */
export function judge(alternatives: string[], item: PracticeItem): SpeechResult {
  const heardList = alternatives.map(normalise).filter(Boolean)
  const target = normalise(item.text)
  const partner = item.partner ? normalise(item.partner) : ''
  const top = heardList[0] ?? ''

  if (heardList.some((h) => containsPhrase(h, target))) return { kind: 'correct', heard: target }
  const errorHeard = heardList.find((h) => containsPhrase(h, partner))
  if (partner && errorHeard) return { kind: 'error', heard: partner }
  return { kind: 'unclear', heard: top }
}

export type ListenFailure = 'no-speech' | 'not-allowed' | 'network' | 'unsupported' | 'other'

export interface Listener {
  /** Stop listening and check what was said so far. */
  stop(): void
  /** Stop without checking. */
  cancel(): void
}

/**
 * Start listening. Calls onDone with the browser's guesses (best first),
 * or onFail if something went wrong. Audio is never recorded or saved.
 */
export function listen(onDone: (alternatives: string[]) => void, onFail: (why: ListenFailure) => void): Listener {
  const Ctor = getCtor()
  if (!Ctor) {
    onFail('unsupported')
    return { stop() {}, cancel() {} }
  }
  const rec = new Ctor()
  rec.lang = 'en-GB'
  rec.maxAlternatives = 5
  rec.interimResults = false
  rec.continuous = false

  let finished = false
  let switchToUS = false
  const alternatives: string[] = []

  rec.onresult = (e) => {
    for (let i = 0; i < e.results.length; i++) {
      const result = e.results[i]
      for (let j = 0; j < result.length; j++) alternatives.push(result[j].transcript)
    }
  }
  rec.onerror = (e) => {
    if (finished) return
    // Some devices have no en-GB speech model: restart once in en-US (see onend).
    if (e.error === 'language-not-supported' && rec.lang === 'en-GB') {
      switchToUS = true
      return
    }
    finished = true
    const map: Record<string, ListenFailure> = {
      'no-speech': 'no-speech',
      'not-allowed': 'not-allowed',
      'service-not-allowed': 'not-allowed',
      network: 'network',
      aborted: 'other',
    }
    onFail(map[e.error] ?? 'other')
  }
  rec.onend = () => {
    if (finished) return
    if (switchToUS) {
      switchToUS = false
      rec.lang = 'en-US'
      try { rec.start(); return } catch { /* fall through */ }
    }
    finished = true
    if (alternatives.length === 0) onFail('no-speech')
    else onDone(alternatives)
  }

  try {
    rec.start()
  } catch {
    finished = true
    onFail('other')
  }

  return {
    stop() { try { rec.stop() } catch { /* already stopped */ } },
    cancel() { finished = true; try { rec.abort() } catch { /* already stopped */ } },
  }
}
