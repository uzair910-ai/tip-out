// TH-meter: half-circle dial with red "tree" / orange "unclear" / green "three".
// Honest: the needle shows what the speech check RECOGNISED (error word,
// unclear, or the right word). It is not a precise pronunciation score.

export type MeterReading = 'idle' | 'error' | 'unclear' | 'correct'

const ANGLE: Record<MeterReading, number> = { idle: 0, error: -58, unclear: 0, correct: 58 }

interface Props {
  reading: MeterReading
  errorLabel: string
  correctLabel: string
  width?: number
}

export function THMeter({ reading, errorLabel, correctLabel, width = 146 }: Props) {
  const label =
    reading === 'idle'
      ? 'TH-meter waiting for your word'
      : `TH-meter: ${reading === 'correct' ? correctLabel : reading === 'error' ? errorLabel : 'unclear'}`
  return (
    <svg width={width} height={(width * 100) / 170} viewBox="0 0 170 100" role="img" aria-label={label}>
      <path d="M15 88 A70 70 0 0 1 155 88" fill="none" stroke="#0B3F4C" strokeWidth="18" />
      <path d="M15 88 A70 70 0 0 1 50 27" fill="none" stroke="#D7263D" strokeWidth="18" />
      <path d="M50 27 A70 70 0 0 1 120 27" fill="none" stroke="#F6A13A" strokeWidth="18" />
      <path d="M120 27 A70 70 0 0 1 155 88" fill="none" stroke="#3DBE8B" strokeWidth="18" />
      <text x="16" y="99" fontSize="11" fontWeight="700" fill="#FFB3BD">{errorLabel.slice(0, 9)}</text>
      <text x="154" y="99" fontSize="11" fontWeight="700" fill="#B6F0D6" textAnchor="end">{correctLabel.slice(0, 9)}</text>
      <g
        style={{
          transform: `rotate(${ANGLE[reading]}deg)`,
          transformOrigin: '85px 88px',
          transition: 'transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)',
          opacity: reading === 'idle' ? 0.35 : 1,
        }}
      >
        <path d="M85 88 L85 32" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx="85" cy="88" r="8" fill="#FFFFFF" />
    </svg>
  )
}
