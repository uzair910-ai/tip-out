// Asks for the teacher PIN before any teacher page (when a PIN is set).
import { ChevronLeft, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { PinPad } from '../../components/PinPad'
import { WauKite } from '../../components/WauKite'
import { useTeacherLock } from '../../lib/teacherLock'

export function TeacherGate() {
  const { unlocked, unlock, recover, waitSeconds } = useTeacherLock()
  const [error, setError] = useState<string | null>(null)
  const [forgot, setForgot] = useState(false)
  const [code, setCode] = useState('')

  if (unlocked) return <Outlet />

  return (
    <div className="flex min-h-dvh items-center justify-center bg-teal-deep p-4">
      <main className="w-full max-w-sm rounded-[28px] bg-white p-5 text-teal-ink">
        <div className="mb-2 flex items-center justify-center gap-2">
          <WauKite width={36} />
          <p className="text-lg font-extrabold">Teacher only</p>
        </div>

        {!forgot ? (
          <>
            <PinPad
              title="Enter the teacher PIN"
              disabled={waitSeconds > 0}
              error={waitSeconds > 0 ? `Too many wrong tries. Wait ${waitSeconds} seconds.` : error}
              onComplete={async (pin) => {
                const ok = await unlock(pin)
                setError(ok ? null : 'That PIN is not right. Try again.')
              }}
            />
            <button onClick={() => { setForgot(true); setError(null) }} className="mt-3 h-12 w-full rounded-xl font-bold text-teal-mid">
              Forgot the PIN?
            </button>
          </>
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault()
              if (!(await recover(code))) setError('That recovery code is not right.')
            }}
          >
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><KeyRound size={24} aria-hidden="true" /> Recovery code</h2>
            <p className="text-soft">
              Type the 8-character code you wrote down when you set the PIN. It removes the PIN, and then you can set a new one.
            </p>
            <label className="sr-only" htmlFor="recovery">Recovery code</label>
            <input id="recovery" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" placeholder="ABCD-EFGH"
              className="h-14 rounded-xl border-2 border-teal-pale px-3 text-center text-2xl font-extrabold tracking-widest uppercase" />
            <p role="alert" className="min-h-6 font-bold text-[#A3182B]">{error ?? ''}</p>
            <button className="h-12 rounded-xl bg-teal-deep font-bold text-white">Remove the PIN</button>
            <button type="button" onClick={() => { setForgot(false); setError(null) }} className="h-12 rounded-xl font-bold text-teal-mid">
              Back to the PIN pad
            </button>
            <p className="text-xs text-soft">
              Lost the code too? Clearing the browser's data for this app removes the PIN, but it also deletes all results on this
              device, so load a backup file afterwards.
            </p>
          </form>
        )}

        <Link to="/" className="mt-2 flex h-12 items-center justify-center gap-1 rounded-xl border-2 border-teal-pale font-bold text-teal-ink no-underline">
          <ChevronLeft size={20} aria-hidden="true" /> Back to pupil app
        </Link>
      </main>
    </div>
  )
}
