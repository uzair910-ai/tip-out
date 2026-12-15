// Small wind tank for the practice screen.
export function MiniTank({ percent }: { percent: number }) {
  const p = Math.max(0, Math.min(100, Math.round(percent)))
  return (
    <div className="flex flex-col items-center gap-0.5" role="img" aria-label={`Wind tank ${p} percent`}>
      <div className="relative h-[74px] w-[26px] overflow-hidden rounded-[13px] border-2 border-[#2B8A9C] bg-[#0B3F4C]">
        <div className="absolute inset-x-0 bottom-0 bg-kite transition-[height] duration-700 ease-out" style={{ height: `${p}%` }} />
      </div>
      <span className="text-[11px] font-bold text-[#FFD9A0]">{p}%</span>
    </div>
  )
}
