// Side view of the mouth (original SVG illustration).
// variant: 'th' = tongue tip between teeth, air flows (/θ/)
//          'dh' = same tongue + throat buzz (/ð/)
//          't'  = tongue tip hidden behind top teeth, air stops (/t/)
//          'd'  = like 't' + throat buzz (/d/)
// step: 1, 2 or 3 lights up the part that matches the numbered step.

export type SideVariant = 'th' | 'dh' | 't' | 'd'

interface Props {
  variant: SideVariant
  step?: 0 | 1 | 2 | 3
  width?: number
  label?: string
  /** Show me mode: also draw the wrong (hidden-tip) tongue faded, with an arrow to the right place */
  ghost?: boolean
}

const LINE = '#5E6A99'
const TONGUE = '#E0607E'

export function MouthSide({ variant, step = 0, width = 146, label, ghost = false }: Props) {
  const tipOut = variant === 'th' || variant === 'dh'
  const voiced = variant === 'dh' || variant === 'd'
  const aria =
    label ??
    (tipOut
      ? 'Side view: tongue tip between the teeth, air flowing out'
      : 'Side view: tongue tip hidden behind the top teeth, air stops')

  return (
    <svg viewBox="40 60 265 190" width={width} height={(width * 190) / 265} role="img" aria-label={aria}>
      {/* roof of mouth and top lip */}
      <path d="M60 120 Q120 70 220 80 L250 110 L215 122" fill="none" stroke={LINE} strokeWidth="5" strokeLinejoin="round" />
      {/* top tooth */}
      <rect
        x="214" y="110" width="10" height="22" rx="2"
        fill={step === 2 ? '#FFE2B8' : '#FFFFFF'}
        stroke={step === 2 ? '#F6A13A' : LINE} strokeWidth="3"
        className={step === 2 ? 'diagram-pulse' : undefined}
      />
      {/* bottom tooth */}
      <rect x="214" y="150" width="10" height="20" rx="2" fill="#FFFFFF" stroke={LINE} strokeWidth="3" />
      {/* jaw and bottom lip */}
      <path d="M60 220 Q120 240 215 172 L245 175 Q250 182 240 188 L212 186" fill="none" stroke={LINE} strokeWidth="5" strokeLinejoin="round" />

      {/* Show me: the pupil's wrong tongue position, faded */}
      {ghost && tipOut && (
        <path d="M80 200 Q130 150 190 118 Q206 112 208 120 Q206 128 192 132 Q140 160 95 210z" fill={TONGUE} opacity="0.3" strokeDasharray="5 4" stroke="#A3182B" strokeWidth="1.5" />
      )}
      {/* tongue */}
      {tipOut ? (
        <path d="M80 200 Q140 160 205 140 Q236 136 238 144 Q236 150 205 150 Q150 165 95 210z" fill={TONGUE} />
      ) : (
        <path d="M80 200 Q130 150 190 118 Q206 112 208 120 Q206 128 192 132 Q140 160 95 210z" fill={TONGUE} />
      )}
      {/* Show me: arrow from the wrong place to the right place */}
      {ghost && tipOut && (
        <g stroke="#126B3E" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" className="ghost-arrow">
          <path d="M196 112 Q224 100 232 128" strokeDasharray="6 5" />
          <path d="M224 124 L232 134 L238 122" />
        </g>
      )}
      {/* tongue tip glow for step 1 */}
      {step === 1 && (
        <circle cx={tipOut ? 230 : 203} cy={tipOut ? 144 : 120} r="12" fill="none" stroke="#F6A13A" strokeWidth="4" className="diagram-pulse" />
      )}

      {/* air: flows out for th, blocked for t */}
      {tipOut ? (
        <g stroke="#3DBE8B" strokeWidth="5" strokeLinecap="round" fill="none" className={step === 3 ? 'air-flow' : undefined}>
          <path d="M250 140 L292 130" />
          <path d="M252 147 L296 147" />
          <path d="M250 154 L292 164" />
        </g>
      ) : (
        <g>
          <circle cx="203" cy="118" r="15" fill="none" stroke="#D7263D" strokeWidth="5" />
          <path d="M256 136 L282 162 M282 136 L256 162" stroke="#D7263D" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {/* throat buzz for voiced sounds */}
      {voiced && (
        <path
          d="M48 150 l8 -6 l8 6 l8 -6 l8 6 M48 168 l8 -6 l8 6 l8 -6 l8 6"
          stroke="#F6A13A" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"
          className="buzz"
        />
      )}
    </svg>
  )
}
