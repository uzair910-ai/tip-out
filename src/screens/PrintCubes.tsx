// Printable cube nets: 6 faces, one QR code and word per face.
// Print on A4 (thick paper or card), cut the solid lines, fold the dashed
// lines and glue the grey tabs. Sizes are in millimetres.
import { ChevronLeft, Printer } from 'lucide-react'
import QRCode from 'qrcode'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { WauKite } from '../components/WauKite'
import { CUBES, faceLink, type Cube } from '../content/cubes'
import type { PracticeItem } from '../content/words'

const F = 45 // face size in mm
const T = 9 // glue tab depth in mm

// Where each face sits in the cross-shaped net (column, row).
const SPOTS: [number, number][] = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]

/** A QR code drawn as one SVG path (works offline, prints sharply). */
function QR({ text, size }: { text: string; size: string }) {
  const path = useMemo(() => {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'M' })
    const n = qr.modules.size
    let d = ''
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.modules.data[y * n + x]) d += `M${x + 4} ${y + 4}h1v1h-1z`
    return { d, n: n + 8 }
  }, [text])
  return (
    <svg viewBox={`0 0 ${path.n} ${path.n}`} style={{ width: size, height: size }} shapeRendering="crispEdges" role="img" aria-label={`QR code: ${text}`}>
      <rect width={path.n} height={path.n} fill="#FFFFFF" />
      <path d={path.d} fill="#000000" />
    </svg>
  )
}

function Face({ item, n, appAddress }: { item: PracticeItem; n: number; appAddress: string }) {
  const long = item.text.length > 14
  return (
    <div className="flex h-full w-full flex-col items-center justify-between p-[2mm] text-center text-teal-ink">
      <div className="flex w-full items-center justify-between text-[2.6mm] font-bold text-soft">
        <WauKite width={14} />
        <span>Tip Out! · {n}</span>
      </div>
      <QR text={faceLink(appAddress, item)} size={long ? '24mm' : '27mm'} />
      <div className="leading-[1.05]">
        <p className="font-extrabold" style={{ fontSize: long ? '3.2mm' : '6mm' }}>{item.text}</p>
        {item.partner && <p className="text-[2.8mm] text-wau">not {item.partner}</p>}
      </div>
    </div>
  )
}

function CubeNet({ cube, appAddress }: { cube: Cube; appAddress: string }) {
  const W = 4 * F + 2 * T
  const H = 3 * F + 2 * T
  const x = (col: number) => T + col * F
  const y = (row: number) => T + row * F
  // Glue tabs: one on each edge that is not a fold.
  const tab = (x1: number, y1: number, x2: number, y2: number, dx: number, dy: number) => {
    const i = 0.22
    const ax = x1 + (x2 - x1) * i + dx, ay = y1 + (y2 - y1) * i + dy
    const bx = x2 - (x2 - x1) * i + dx, by = y2 - (y2 - y1) * i + dy
    return `M${x1} ${y1} L${ax} ${ay} L${bx} ${by} L${x2} ${y2}`
  }
  const tabs = [
    tab(x(1), y(0), x(2), y(0), 0, -T), // top of face 1
    tab(x(1), y(0), x(1), y(1), -T, 0), // left of face 1
    tab(x(2), y(0), x(2), y(1), T, 0), // right of face 1
    tab(x(1), y(3), x(2), y(3), 0, T), // bottom of face 6
    tab(x(1), y(2), x(1), y(3), -T, 0), // left of face 6
    tab(x(2), y(2), x(2), y(3), T, 0), // right of face 6
    tab(x(4), y(1), x(4), y(2), T, 0), // right of face 5
  ]
  const folds = [
    `M${x(1)} ${y(1)} H${x(2)}`, `M${x(1)} ${y(2)} H${x(2)}`,
    `M${x(1)} ${y(1)} V${y(2)}`, `M${x(2)} ${y(1)} V${y(2)}`, `M${x(3)} ${y(1)} V${y(2)}`,
    // tab folds
    `M${x(1)} ${y(0)} H${x(2)}`, `M${x(1)} ${y(0)} V${y(1)}`, `M${x(2)} ${y(0)} V${y(1)}`,
    `M${x(1)} ${y(3)} H${x(2)}`, `M${x(1)} ${y(2)} V${y(3)}`, `M${x(2)} ${y(2)} V${y(3)}`, `M${x(4)} ${y(1)} V${y(2)}`,
  ]
  const outline = `M${x(1)} ${y(0)} H${x(2)} V${y(1)} H${x(4)} V${y(2)} H${x(2)} V${y(3)} H${x(1)} V${y(2)} H${x(0)} V${y(1)} H${x(1)}z`

  return (
    <div className="relative" style={{ width: `${W}mm`, height: `${H}mm` }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        {tabs.map((d, i) => <path key={i} d={d} fill="#E3EEEC" stroke="#0F3A44" strokeWidth="0.35" />)}
        <path d={outline} fill="#FFFFFF" stroke="#0F3A44" strokeWidth="0.45" />
        {folds.map((d, i) => <path key={i} d={d} stroke="#4D6E74" strokeWidth="0.3" strokeDasharray="2 1.5" fill="none" />)}
      </svg>
      {cube.faces.map((item, i) => (
        <div key={i} className="absolute" style={{ left: `${x(SPOTS[i][0])}mm`, top: `${y(SPOTS[i][1])}mm`, width: `${F}mm`, height: `${F}mm` }}>
          <Face item={item} n={i + 1} appAddress={appAddress} />
        </div>
      ))}
    </div>
  )
}

export function PrintCubes() {
  const [cubeId, setCubeId] = useState(CUBES[0].id)
  const [wholeSet, setWholeSet] = useState(false)
  const appAddress = `${window.location.origin}${window.location.pathname}`
  const isLocal = /^(localhost|127\.|192\.168\.|10\.)/.test(window.location.hostname)

  const chosen = CUBES.find((c) => c.id === cubeId) ?? CUBES[0]
  const toPrint = wholeSet && chosen.level > 0 ? CUBES.filter((c) => c.level === chosen.level) : [chosen]

  return (
    <div className="min-h-dvh bg-teal-light print:bg-white">
      <div className="no-print mx-auto flex max-w-3xl flex-col gap-3 px-4 pt-4 pb-2">
        <header className="flex items-center gap-2.5">
          <Link to="/me" aria-label="Back" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white text-teal-deep">
            <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
          </Link>
          <h1 className="flex-1 text-2xl font-extrabold">Print cube faces</h1>
        </header>

        <div className="flex flex-wrap items-end gap-3 rounded-[20px] bg-white p-4">
          <label className="flex min-w-56 flex-1 flex-col gap-1 text-sm font-bold">
            Cube
            <select
              value={cubeId}
              onChange={(e) => setCubeId(e.target.value)}
              className="h-12 rounded-xl border-2 border-[#9CC5BE] bg-white px-3 text-base font-bold"
            >
              {CUBES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className={`flex h-12 items-center gap-2 text-sm font-bold ${chosen.level === 0 ? 'opacity-40' : ''}`}>
            <input type="checkbox" className="h-5 w-5" checked={wholeSet} disabled={chosen.level === 0} onChange={(e) => setWholeSet(e.target.checked)} />
            Whole set for this level
          </label>
          <button onClick={() => window.print()} className="flex h-12 items-center gap-2 rounded-xl bg-kite px-5 text-lg font-extrabold text-[#2E1A00]">
            <Printer size={20} aria-hidden="true" /> Print
          </button>
        </div>

        <p className="text-sm text-soft">
          Print on A4 card. Cut along the solid lines, fold the dashed lines, and glue the grey tabs inside.
          {toPrint.length > 1 && ` This prints ${toPrint.length} cubes, one per page.`}
        </p>
        {isLocal && (
          <p className="rounded-xl bg-[#FFF3E0] px-3 py-2 text-sm font-bold text-kite-deep">
            You are on a test address ({window.location.host}). Print from the published link so the codes open the app on every phone.
          </p>
        )}
      </div>

      <div className="flex flex-col items-center gap-6 pb-8 print:gap-0 print:pb-0">
        {toPrint.map((cube) => (
          <section key={cube.id} className="print-page flex flex-col items-center gap-[4mm] bg-white p-[6mm] shadow print:shadow-none">
            <p className="self-start text-[4mm] font-extrabold text-teal-ink">
              Tip Out! cube · {cube.name}
            </p>
            <CubeNet cube={cube} appAddress={appAddress} />
            <p className="self-start text-[3mm] text-soft">
              Cut solid lines · fold dashed lines · glue grey tabs · scan the top face in the Tip Out! app or with any phone camera
            </p>
          </section>
        ))}
      </div>
    </div>
  )
}
