// Sidebar section: set, change or remove the teacher PIN, and lock now.
import { KeyRound, X } from 'lucide-react'
import { useState } from 'react'
import { PinPad } from '../../components/PinPad'
import { useTeacherLock } from '../../lib/teacherLock'

type Step = { kind: 'closed' } | { kind: 'first' } | { kind: 'confirm'; pin: string } | { kind: 'code'; code: string } | { kind: 'remove' }

export function PinSettings() {
  const { hasPin, setPin, removePin } = useTeacherLock()
  const [step, setStep] = useState<Step>({ kind: 'closed' })
  const [error, setError] = useState<string | null>(null)
  const close = () => { setStep({ kind: 'closed' }); setError(null) }

  return (
    <div className="flex flex-col gap-2">
      {hasPin ? (
        <>
          <div className="flex gap-1.5">
            <button onClick={() => setStep({ kind: 'first' })} className="h-11 flex-1 rounded-xl bg-teal-mid px-2 text-sm font-bold text-white">Change PIN</button>
            <button onClick={() => setStep({ kind: 'remove' })} className="h-11 flex-1 rounded-xl bg-teal-mid px-2 text-sm font-bold text-white">Remove PIN</button>
          </div>
        </>
      ) : (
        <>
          <button onClick={() => setStep({ kind: 'first' })} className="flex h-11 items-center gap-2 rounded-xl bg-kite px-3 font-bold text-[#2E1A00]">
            <KeyRound size={18} aria-hidden="true" /> Set a teacher PIN
          </button>
          <p className="text-xs font-bold text-[#FFD9A0]">No PIN yet: pupils can open this dashboard.</p>
        </>
      )}

      {step.kind !== 'closed' && (
        <div role="dialog" aria-modal="true" aria-label="Teacher PIN" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3A44]/60 p-4">
          <div className="relative w-full max-w-sm rounded-[24px] bg-white p-5 text-teal-ink">
            {step.kind !== 'code' && (
              <button onClick={close} aria-label="Cancel" className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-teal-light">
                <X size={20} aria-hidden="true" />
              </button>
            )}

            {step.kind === 'first' && (
              <PinPad
                key="first"
                title={hasPin ? 'Choose a new PIN' : 'Choose a 4-digit PIN'}
                note="Pick one the pupils won't guess (not 1234 or 0000)."
                error={error}
                onComplete={(pin) => {
                  if (/^(\d)\1{3}$/.test(pin) || pin === '1234' || pin === '4321') { setError('That PIN is too easy to guess. Choose another.'); return }
                  setError(null)
                  setStep({ kind: 'confirm', pin })
                }}
              />
            )}

            {step.kind === 'confirm' && (
              <PinPad
                key="confirm"
                title="Type the PIN again"
                error={error}
                onComplete={async (pin) => {
                  if (pin !== step.pin) { setError("The two PINs don't match. Start again."); setStep({ kind: 'first' }); return }
                  setError(null)
                  setStep({ kind: 'code', code: await setPin(pin) })
                }}
              />
            )}

            {step.kind === 'code' && (
              <div className="flex flex-col gap-3 text-center">
                <h2 className="text-2xl font-extrabold">PIN saved</h2>
                <p className="text-soft">Write down this recovery code and keep it somewhere safe. If you forget the PIN, this code removes it.</p>
                <p className="rounded-xl border-4 border-dashed border-kite py-3 text-[34px] font-extrabold tracking-widest" aria-label={`Recovery code ${step.code.split('').join(' ')}`}>
                  {step.code}
                </p>
                <button onClick={close} className="h-12 rounded-xl bg-teal-deep font-bold text-white">I have written it down</button>
              </div>
            )}

            {step.kind === 'remove' && (
              <div className="flex flex-col gap-3">
                <h2 className="text-2xl font-extrabold">Remove the PIN?</h2>
                <p className="text-soft">Anyone using this device will be able to open the teacher dashboard.</p>
                <button onClick={async () => { await removePin(); close() }} className="h-12 rounded-xl bg-wau font-bold text-white">Yes, remove the PIN</button>
                <button onClick={close} className="h-12 rounded-xl border-2 border-teal-pale font-bold">Cancel</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
