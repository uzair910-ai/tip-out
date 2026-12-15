// A traditional Malaysian kite (wau), drawn in SVG. `skin` picks its colours.
import { KITE_SKINS } from '../content/rewards'

interface Props {
  width?: number
  className?: string
  skin?: string
  label?: string
}

export function WauKite({ width = 46, className = '', skin = 'merah', label }: Props) {
  const s = KITE_SKINS.find((k) => k.id === skin) ?? KITE_SKINS[0]
  return (
    <svg
      width={width}
      height={(width * 50) / 48}
      viewBox="0 0 48 50"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d="M24 2 L42 18 L24 34 L6 18z" fill={s.body} />
      <path d="M24 2 V34 M6 18 H42" stroke={s.cross} strokeWidth="2" />
      <circle cx="24" cy="18" r="5" fill={s.centre} />
      {s.crescent ? (
        <path d="M10 34 Q24 48 38 34 Q24 41 10 34z" fill={s.body} stroke={s.cross} strokeWidth="1.5" />
      ) : (
        <path d="M24 34 Q20 38 24 42 Q28 46 24 49" stroke="#FFD9A0" strokeWidth="2" fill="none" />
      )}
    </svg>
  )
}
