// Front view of the mouth (original SVG illustration).
// 'out' = tongue tip peeks out between the teeth (/θ/, /ð/)
// 'hidden' = teeth close, tongue hidden behind them (/t/, /d/)

interface Props {
  variant: 'out' | 'hidden'
  width?: number
  label?: string
}

export function MouthFront({ variant, width = 146, label }: Props) {
  const out = variant === 'out'
  const aria = label ?? (out ? 'Front view: tongue tip peeks out between the teeth' : 'Front view: teeth close, tongue hidden')
  return (
    <svg viewBox="20 30 180 120" width={width} height={(width * 120) / 180} role="img" aria-label={aria}>
      {/* lips */}
      <path d="M30 90 Q70 40 110 52 Q150 40 190 90 Q150 140 110 136 Q70 140 30 90z" fill="#C9536A" />
      {/* inside of mouth */}
      <path d={out ? 'M50 90 Q110 58 170 90 Q110 124 50 90z' : 'M56 90 Q110 74 164 90 Q110 106 56 90z'} fill="#5A1E2C" />
      {/* top teeth */}
      <rect x="66" y={out ? 70 : 78} width="88" height="13" rx="4" fill="#FFFFFF" />
      <path d={`M88 ${out ? 70 : 78} v13 M110 ${out ? 70 : 78} v13 M132 ${out ? 70 : 78} v13`} stroke="#E6E6E6" strokeWidth="2" />
      {/* bottom teeth */}
      <rect x="70" y={out ? 98 : 92} width="80" height="11" rx="4" fill="#FFFFFF" />
      {/* tongue tip */}
      {out && <ellipse cx="110" cy="91" rx="26" ry="9" fill="#FF8FA0" />}
      {out && <path d="M110 86 v8" stroke="#E0607E" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  )
}
