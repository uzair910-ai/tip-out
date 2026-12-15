// The "magic mirror": live front camera, flipped like a real mirror, with a
// dashed oval to line up the mouth. Video stays on the device. It is never
// recorded or uploaded. If the camera is refused or missing, it shows the
// front-view diagram instead.
import { CameraOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { MouthFront } from './diagrams/MouthFront'

type State = 'starting' | 'live' | 'off'

export function CameraMirror({ className = '' }: { className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  // No camera API (e.g. not on HTTPS, or an old browser): show the picture instead.
  const [state, setState] = useState<State>(() => (typeof navigator.mediaDevices?.getUserMedia === 'function' ? 'starting' : 'off'))

  useEffect(() => {
    let stream: MediaStream | null = null
    let cancelled = false

    if (typeof navigator.mediaDevices?.getUserMedia !== 'function') return
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop())
          return
        }
        stream = s
        if (videoRef.current) {
          videoRef.current.srcObject = s
          videoRef.current.play().catch(() => {})
        }
        setState('live')
      })
      .catch(() => !cancelled && setState('off'))

    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop()) // turn the camera light off
    }
  }, [])

  return (
    <div className={`relative overflow-hidden rounded-[22px] bg-[#0B3F4C] ${className}`}>
      <video
        ref={videoRef}
        muted
        playsInline
        aria-label="Your mirror: live camera"
        className={`absolute inset-0 h-full w-full -scale-x-100 object-cover ${state === 'live' ? '' : 'hidden'}`}
      />
      {state === 'off' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-2 text-center">
          <MouthFront variant="out" width={120} label="Front view: tongue tip peeks out between the teeth" />
          <p className="flex items-center gap-1 text-xs font-bold text-teal-pale">
            <CameraOff size={14} aria-hidden="true" /> Camera off. Copy this picture.
          </p>
        </div>
      )}
      {state !== 'off' && (
        /* dashed oval guide over the mouth area */
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          <ellipse cx="50" cy="66" rx="30" ry="17" fill="none" stroke="#F6E05E" strokeWidth="3.5" strokeDasharray="10 8" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <p className="absolute top-2 left-2.5 rounded-full bg-[#0B3F4C]/70 px-1.5 text-xs font-bold text-teal-pale">YOUR MIRROR</p>
    </div>
  )
}
