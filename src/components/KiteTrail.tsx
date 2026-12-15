// The 5 stops of the kite journey across Malaysia.
import { Lock, Star } from 'lucide-react'
import { STOPS } from '../content/words'

interface Props {
  stars: number[]
  currentStop: number
}

export function KiteTrail({ stars, currentStop }: Props) {
  return (
    <ol className="grid grid-cols-5 gap-1.5 rounded-[22px] bg-white p-3 text-center text-xs font-bold">
      {STOPS.map((stop, i) => {
        const done = i < currentStop
        const current = i === currentStop
        const n = stars[i] ?? 0
        return (
          <li key={stop} className={done || current ? '' : 'text-locked-ink'}>
            <div
              className={[
                'flex h-[62px] flex-col items-center justify-center rounded-[14px] text-xl font-extrabold leading-none',
                done && 'bg-go text-white',
                current && 'border-[3px] border-teal-deep bg-kite text-[#3A2200]',
                !done && !current && 'bg-locked',
              ].filter(Boolean).join(' ')}
              aria-label={
                done ? `${stop}: ${n} of 3 stars` : current ? `${stop}: you are here` : `${stop}: locked`
              }
            >
              {i + 1}
              {done && (
                <span className="mt-1 flex gap-px" aria-hidden="true">
                  {[0, 1, 2].map((s) => (
                    <Star key={s} size={11} strokeWidth={2.5} fill={s < n ? 'currentColor' : 'none'} />
                  ))}
                </span>
              )}
              {!done && !current && <Lock size={12} strokeWidth={2.5} className="mt-1" aria-hidden="true" />}
            </div>
            <span className="mt-0.5 block">{stop}</span>
          </li>
        )
      })}
    </ol>
  )
}
