// Tok Wau, the friendly kite grandfather who gives short tips.
export function TokWauFace({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <circle cx="24" cy="24" r="24" fill="#FFD9A0" />
      <path d="M10 18 Q24 4 38 18 L36 22 L12 22z" fill="#2E2E2E" />
      <circle cx="24" cy="28" r="12" fill="#B57A4E" />
      <path d="M15 31 Q24 42 33 31 Q24 36 15 31z" fill="#F2F2F2" />
      <circle cx="20" cy="27" r="1.8" fill="#1B1B1B" />
      <circle cx="28" cy="27" r="1.8" fill="#1B1B1B" />
      <path d="M20.5 33 Q24 35.5 27.5 33" stroke="#1B1B1B" strokeWidth="1.6" fill="none" />
    </svg>
  )
}
