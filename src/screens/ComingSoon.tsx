// Friendly placeholder for screens that are built in a later phase.
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'
import { WauKite } from '../components/WauKite'

export function ComingSoon({ title, phase, note }: { title: string; phase: number; note: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3 rounded-b-[28px] bg-teal-deep px-4 pt-[max(16px,env(safe-area-inset-top))] pb-4 text-white">
        <Link to="/" aria-label="Back to home" className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-mid text-white">
          <ArrowLeft size={24} strokeWidth={2.4} aria-hidden="true" />
        </Link>
        <h1 className="text-[22px] font-extrabold">{title}</h1>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <WauKite width={96} className="kite-bob" />
        <p className="text-2xl font-extrabold">Coming soon</p>
        <p className="text-soft">{note}</p>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-kite-deep">Built in phase {phase}</span>
      </main>
      <BottomNav />
    </div>
  )
}
