// Read-aloud helper using the browser's built-in text-to-speech.
// Used by the speaker buttons next to words, instructions and Tok Wau tips.

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang === 'en-GB') ??
    voices.find((v) => v.lang.startsWith('en-GB')) ??
    voices.find((v) => v.lang.startsWith('en'))
  )
}

/** Speak some text slowly and clearly. Safe to call when unsupported (does nothing). */
export function speak(text: string, rate = 0.85): void {
  if (!canSpeak()) return
  const synth = window.speechSynthesis
  synth.cancel() // stop anything already talking
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-GB'
  utterance.rate = rate
  const voice = pickVoice()
  if (voice) utterance.voice = voice
  synth.speak(utterance)
}
