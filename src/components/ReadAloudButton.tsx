// A round speaker button that reads text aloud (for Year 1–2 pupils).
import { Volume2 } from 'lucide-react'
import { speak } from '../lib/speak'

interface Props {
  text: string
  label?: string
  size?: 'md' | 'lg'
  tone?: 'deep' | 'mid'
}

export function ReadAloudButton({ text, label = 'Read aloud', size = 'md', tone = 'mid' }: Props) {
  const dims = size === 'lg' ? 'h-[52px] w-[52px]' : 'h-12 w-12'
  const bg = tone === 'deep' ? 'bg-teal-deep' : 'bg-teal-mid'
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => speak(text)}
      className={`${dims} ${bg} flex shrink-0 items-center justify-center rounded-full text-white active:scale-95 transition-transform`}
    >
      <Volume2 size={size === 'lg' ? 26 : 22} strokeWidth={2.2} aria-hidden="true" />
    </button>
  )
}
