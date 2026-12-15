// A small traditional Malaysian kite (wau), drawn in SVG.
export function WauKite({ width = 46, className = '' }: { width?: number; className?: string }) {
  return (
    <svg width={width} height={(width * 42) / 48} viewBox="0 0 48 42" aria-hidden="true" className={className}>
      <path d="M24 2 L42 18 L24 34 L6 18z" fill="#D7263D" />
      <path d="M24 2 V34 M6 18 H42" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="24" cy="18" r="5" fill="#F6A13A" />
      <path d="M24 34 Q20 38 24 42" stroke="#FFD9A0" strokeWidth="2" fill="none" />
    </svg>
  )
}
