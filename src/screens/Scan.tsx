// Scan cube: roll the real cube, point the camera at the top face.
// If there is no camera (or it is refused), roll a virtual cube instead.
import { CameraOff, ChevronLeft, Dices, ScanLine } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { TokWauFace } from '../components/TokWau'
import { CUBES, readScannedCode } from '../content/cubes'
import { findItem } from '../content/words'
import { scanVideo } from '../lib/qrScanner'

type CamState = 'starting' | 'live' | 'off'
const INSTRUCTION = 'Roll the cube. Then point the camera at the top face.'

export function Scan() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [cam, setCam] = useState<CamState>(() => (typeof navigator.mediaDevices?.getUserMedia === 'function' ? 'starting' : 'off'))
  const [mirrored, setMirrored] = useState(false)
  const [found, setFound] = useState<string | null>(null)
  const [unknown, setUnknown] = useState(false)
  const [rolling, setRolling] = useState(false)
  const [rolled, setRolled] = useState<string | null>(null)
  const [scanKey, setScanKey] = useState(0) // bump to scan again after an unknown code

  // Start the camera (back camera on phones).
  useEffect(() => {
    if (typeof navigator.mediaDevices?.getUserMedia !== 'function') return
    let stream: MediaStream | null = null
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop())
        stream = s
        // A laptop only has a front camera: flip it so it feels like a mirror.
        setMirrored(s.getVideoTracks()[0]?.getSettings().facingMode !== 'environment')
        if (videoRef.current) {
          videoRef.current.srcObject = s
          videoRef.current.play().catch(() => {})
        }
        setCam('live')
      })
      .catch(() => !cancelled && setCam('off'))
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  // Look for a QR code while the camera is on.
  useEffect(() => {
    if (cam !== 'live' || !videoRef.current) return
    const stop = scanVideo(videoRef.current, (raw) => {
      const word = readScannedCode(raw)
      const match = word ? findItem(word) : undefined
      if (!match) {
        setUnknown(true)
        window.setTimeout(() => { setUnknown(false); setScanKey((k) => k + 1) }, 2000)
        return
      }
      navigator.vibrate?.(80)
      setFound(match.item.text)
      window.setTimeout(() => navigate(`/cube/${encodeURIComponent(match.item.text)}`), 700)
    })
    return stop
  }, [cam, navigate, scanKey])

  function rollVirtual() {
    setRolling(true)
    setRolled(null)
    window.setTimeout(() => {
      const faces = CUBES[0].faces
      setRolled(faces[Math.floor(Math.random() * faces.length)].text)
      setRolling(false)
    }, 900)
  }

  return (
    <div className="flex min-h-dvh flex-col gap-3 bg-teal-deep px-3.5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(18px,env(safe-area-inset-bottom))] text-white">
      <header className="flex items-center gap-2.5">
        <Link to="/" aria-label="Back to home" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-teal-mid text-white">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
        </Link>
        <h1 className="flex-1 text-2xl font-extrabold">Scan cube</h1>
        <ReadAloudButton text={INSTRUCTION} label="Read the instruction aloud" />
      </header>

      {/* Camera */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[28px] bg-[#0B3F4C]">
        <video
          ref={videoRef}
          muted
          playsInline
          aria-label="Camera view for scanning the cube"
          className={`absolute inset-0 h-full w-full object-cover ${mirrored ? '-scale-x-100' : ''} ${cam === 'live' ? '' : 'hidden'}`}
        />
        {cam !== 'off' && (
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            <g stroke={found ? '#3DBE8B' : '#F6A13A'} strokeWidth="2.5" fill="none" strokeLinecap="round">
              <path d="M18 30 V18 H30 M70 18 H82 V30 M82 70 V82 H70 M30 82 H18 V70" />
            </g>
          </svg>
        )}
        {cam === 'starting' && <p className="absolute inset-0 flex items-center justify-center text-teal-pale">Starting camera…</p>}
        {cam === 'off' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-8 text-center">
            <CameraOff size={44} className="text-teal-pale" aria-hidden="true" />
            <p className="text-lg font-bold">The camera is off</p>
            <p className="text-sm text-teal-pale">No problem! Roll the virtual cube below instead.</p>
          </div>
        )}
        {found && (
          <div role="status" className="pop-in absolute inset-x-6 bottom-6 rounded-2xl bg-go px-4 py-3 text-center text-xl font-extrabold">
            Found: {found}!
          </div>
        )}
        {unknown && (
          <div role="status" className="pop-in absolute inset-x-6 bottom-6 rounded-2xl bg-wau px-4 py-3 text-center text-base font-bold">
            That code is not from a Tip Out! cube.
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 rounded-[20px] bg-teal-mid px-3.5 py-2.5">
        <ScanLine size={30} className="shrink-0 text-kite" aria-hidden="true" />
        <p className="text-base leading-snug">{INSTRUCTION}</p>
      </div>

      {/* Virtual cube */}
      <section className="flex items-center gap-3 rounded-[20px] bg-white px-3.5 py-3 text-teal-ink">
        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-kite text-[#3A2200] ${rolling ? 'animate-spin' : ''}`}>
          <Dices size={34} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-kite-deep">NO CUBE? ROLL A VIRTUAL ONE</p>
          {rolled ? (
            <p className="truncate text-2xl font-extrabold leading-tight">{rolled}</p>
          ) : (
            <p className="text-sm text-soft">{rolling ? 'Rolling…' : 'Starter mix: 6 faces'}</p>
          )}
        </div>
        {rolled ? (
          <Link to={`/cube/${encodeURIComponent(rolled)}`} className="flex h-12 items-center rounded-xl bg-teal-deep px-3.5 font-bold text-white no-underline">
            Play
          </Link>
        ) : (
          <button onClick={rollVirtual} disabled={rolling} className="h-12 rounded-xl bg-teal-deep px-3.5 font-bold text-white disabled:opacity-60">
            Roll
          </button>
        )}
      </section>

      <div className="mt-auto flex items-center gap-2.5 rounded-[18px] bg-teal-mid px-3 py-2.5">
        <TokWauFace size={40} />
        <p className="flex-1 text-sm leading-snug">
          <b className="text-kite">Tok Wau:</b> Keep the cube still and in the light. The code goes inside the orange corners.
        </p>
      </div>
    </div>
  )
}
