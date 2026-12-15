// The menu bar at the bottom: Home, Practise, Badges, Me.
import { Award, Home, Mic, User } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const ITEMS = [
  { to: '/', label: 'Home', Icon: Home },
  { to: '/practise', label: 'Practise', Icon: Mic },
  { to: '/badges', label: 'Badges', Icon: Award },
  { to: '/me', label: 'Me', Icon: User },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-10 mt-auto flex justify-around bg-white pt-2 pb-[max(10px,env(safe-area-inset-bottom))] text-[13px] font-bold shadow-[0_-4px_16px_rgba(15,76,92,0.08)]"
    >
      {ITEMS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `flex min-h-12 min-w-16 flex-col items-center justify-center no-underline ${isActive ? 'text-teal-deep' : 'text-locked-ink'}`
          }
        >
          <Icon size={24} strokeWidth={2.2} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
