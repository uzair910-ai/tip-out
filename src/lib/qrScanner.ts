// Reads QR codes from a live <video>. Uses the browser's built-in
// BarcodeDetector when it has one (Chrome on Android), otherwise jsQR.
// Frames are read on the device only; nothing is saved or uploaded.

interface DetectorLike {
  detect(source: CanvasImageSource): Promise<{ rawValue: string }[]>
}
type DetectorCtor = {
  new (opts: { formats: string[] }): DetectorLike
  getSupportedFormats?: () => Promise<string[]>
}

async function makeReader(): Promise<(video: HTMLVideoElement) => Promise<string | null>> {
  const Ctor = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector
  if (Ctor) {
    try {
      const formats = (await Ctor.getSupportedFormats?.()) ?? ['qr_code']
      if (formats.includes('qr_code')) {
        const detector = new Ctor({ formats: ['qr_code'] })
        return async (video) => (await detector.detect(video))[0]?.rawValue ?? null
      }
    } catch {
      /* fall back to jsQR below */
    }
  }

  // Fallback: draw a small copy of the frame and decode it with jsQR.
  const { default: jsQR } = await import('jsqr')
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  return async (video) => {
    if (!ctx || !video.videoWidth) return null
    const scale = Math.min(1, 640 / video.videoWidth)
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
    return jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })?.data ?? null
  }
}

/** Looks at the video about 4 times a second until a code is found. Returns a stop function. */
export function scanVideo(video: HTMLVideoElement, onCode: (text: string) => void): () => void {
  let stopped = false
  let timer = 0
  makeReader().then((read) => {
    const tick = async () => {
      if (stopped) return
      try {
        const code = video.readyState >= 2 ? await read(video) : null
        if (code && !stopped) {
          onCode(code)
          return
        }
      } catch {
        /* a bad frame: just try the next one */
      }
      timer = window.setTimeout(tick, 250)
    }
    tick()
  })
  return () => {
    stopped = true
    window.clearTimeout(timer)
  }
}
