// Badge collection screen.
import { Award, Calendar, Flag, Flame, Gift, Lock, Sparkles, Star, Sun, Trophy, Users, Zap } from 'lucide-react'
import { BottomNav } from '../components/BottomNav'
import { BADGES, type BadgeIcon } from '../content/rewards'
import { useProgress } from '../lib/progress'

const ICONS: Record<BadgeIcon, typeof Award> = {
  sparkles: Sparkles, flame: Flame, zap: Zap, star: Star, calendar: Calendar,
  users: Users, trophy: Trophy, flag: Flag, sun: Sun, gift: Gift,
}

export function Badges() {
  const { progress } = useProgress()
  const earned = new Set(progress.badges)
  const count = BADGES.filter((b) => earned.has(b.id)).length

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="rounded-b-[28px] bg-teal-deep px-4 pt-[max(16px,env(safe-area-inset-top))] pb-4 text-white">
        <h1 className="text-[26px] font-extrabold">Badges</h1>
        <p className="text-teal-pale">{count} of {BADGES.length} collected</p>
        <div className="mt-2 h-3 rounded-full bg-[#0B3F4C]">
          <div className="h-3 rounded-full bg-kite transition-[width]" style={{ width: `${(count / BADGES.length) * 100}%` }} />
        </div>
      </header>
      <ul className="grid grid-cols-2 gap-2.5 px-3.5 py-3.5">
        {BADGES.map((b) => {
          const have = earned.has(b.id)
          const Icon = ICONS[b.icon]
          return (
            <li key={b.id} className={`flex items-center gap-2.5 rounded-[20px] p-3 ${have ? 'bg-white' : 'bg-locked'}`}>
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${have ? 'bg-kite text-[#3A2200]' : 'bg-white/70 text-locked-ink'}`}>
                {have ? <Icon size={24} strokeWidth={2.2} aria-hidden="true" /> : <Lock size={20} aria-hidden="true" />}
              </span>
              <div className="min-w-0">
                <p className={`text-[15px] font-extrabold leading-tight ${have ? '' : 'text-locked-ink'}`}>{b.name}</p>
                <p className="text-xs leading-snug text-soft">{have ? 'Earned!' : b.how}</p>
              </div>
            </li>
          )
        })}
      </ul>
      <BottomNav />
    </div>
  )
}
