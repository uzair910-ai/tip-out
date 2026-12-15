// A big number pad for the 4-digit teacher PIN (works with a keyboard too).
import { Delete } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PIN_LENGTH } from '../lib/teacherLock'

interface Props {
  title: string
  note?: string
  error?: string | null
  disabled?: boolean
  /** Called with the 4 digits; return false to clear and try again. */
  onComplete: (pin: string) => void | Promise<void>
}

export function PinPad({ title, note, error, disabled = false, onComplete }: Props) {
  const [pin, setPin] = useState('')

  async function press(key: string) {
    if (disabled) return
    if (key === 'back') { setPin((p) => p.slice(0, -1)); return }
    if (pin.length >= PIN_LENGTH) return
    const next = pin + key
    setPin(next)
    if (next.length === PIN_LENGTH) {
      await onComplete(next)
      setPin('')
    }
  }

  // Keyboard: digits and Backspace
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (/^[0-9]$/.test(e.key)) press(e.key)
      else if (e.key === 'Backspace') press('back')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="flex flex-col items-center gap-3">
      <h2 className="text-center text-2xl font-extrabold">{title}</h2>
      {note && <p className="text-center text-soft">{note}</p>}
      <div className="flex gap-3" aria-label={`${pin.length} of ${PIN_LENGTH} digits entered`} role="status">
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span key={i} className={`h-5 w-5 rounded-full border-[3px] border-teal-deep ${i < pin.length ? 'bg-teal-deep' : ''}`} />
        ))}
      </div>
      <p role="alert" className="min-h-6 text-center font-bold text-[#A3182B]">{error ?? ''}</p>
      <div className="grid grid-cols-3 gap-2.5">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button key={d} type="button" disabled={disabled} onClick={() => press(d)}
            className="h-16 w-20 rounded-[18px] bg-teal-light text-[28px] font-extrabold text-teal-ink active:scale-95 disabled:opacity-40">
            {d}
          </button>
        ))}
        <span />
        <button type="button" disabled={disabled} onClick={() => press('0')}
          className="h-16 w-20 rounded-[18px] bg-teal-light text-[28px] font-extrabold text-teal-ink active:scale-95 disabled:opacity-40">
          0
        </button>
        <button type="button" disabled={disabled} onClick={() => press('back')} aria-label="Delete last digit"
          className="flex h-16 w-20 items-center justify-center rounded-[18px] text-teal-ink active:scale-95 disabled:opacity-40">
          <Delete size={28} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
