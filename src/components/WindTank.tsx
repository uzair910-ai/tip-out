// The vertical wind tank gauge with a wau kite on top.
// It shows how close the pupil is to flying to the next stop.
import { WauKite } from './WauKite'

interface Props {
  percent: number
  height?: number
  width?: number
  skin?: string
}

export function WindTank({ percent, height = 150, width = 40, skin }: Props) {
  const p = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <div className="flex flex-col items-center gap-1" role="img" aria-label={`Wind tank ${p} percent full`}>
      <WauKite width={Math.round(width * 1.15)} className="kite-bob" skin={skin} />
      <div
        className="relative overflow-hidden rounded-full border-[3px] border-[#2B8A9C] bg-[#0B3F4C]"
        style={{ width, height }}
      >
        <div
          className="absolute inset-x-0 bottom-0 bg-kite transition-[height] duration-700 ease-out"
          style={{ height: `${p}%` }}
        />
        <div
          className="absolute inset-x-0 bottom-0 bg-[#FF7A2F] transition-[height] duration-700 ease-out"
          style={{ height: `${Math.min(p, 40)}%` }}
        />
        {[25, 50, 75].map((mark) => (
          <div key={mark} className="absolute inset-x-1.5 h-0.5 bg-white/70" style={{ top: `${mark}%` }} />
        ))}
      </div>
    </div>
  )
}
