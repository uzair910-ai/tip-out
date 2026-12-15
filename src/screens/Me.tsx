// "Me": the pupil's avatar, stats, kite and a reset option.
import { Award, Coins, Download, Flame, GraduationCap, Smartphone, WifiOff, Palette, Printer, Star, Trophy, Users, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { BottomNav } from '../components/BottomNav'
import { WauKite } from '../components/WauKite'
import { KITE_SKINS } from '../content/rewards'
import { DEMO_PROGRESS, FRESH_PROGRESS, levelNumber, useProgress } from '../lib/progress'
import { isInstalled, useInstallPrompt, useOnline } from '../lib/install'
import { useSchool } from '../lib/school'

export function Me() {
  const { progress, reset } = useProgress()
  const { school } = useSchool()
  const isGuest = !school.pupils.some((p) => p.id === school.activePupilId)
  const [confirm, setConfirm] = useState(false)
  const { canInstall, install } = useInstallPrompt()
  const online = useOnline()
  const stars = progress.stars.reduce((a, b) => a + b, 0)
  const stats = [
    { label: 'coins', value: progress.coins, Icon: Coins },
    { label: 'words right', value: progress.totalCorrect, Icon: Trophy },
    { label: 'best combo', value: `x${progress.bestCombo}`, Icon: Zap },
    { label: 'day streak', value: progress.streakDays, Icon: Flame },
    { label: 'stars', value: stars, Icon: Star },
    { label: 'badges', value: progress.badges.length, Icon: Award },
  ]

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-4 rounded-b-[28px] bg-teal-deep px-4 pt-[max(18px,env(safe-area-inset-top))] pb-5 text-white">
        <div className="overflow-hidden rounded-full border-4 border-kite">
          <Avatar look={progress.avatar} size={96} title="Your avatar" />
        </div>
        <div className="flex-1">
          <h1 className="text-[26px] font-extrabold leading-tight">{progress.name}</h1>
          <p className="text-teal-pale">Wau Pilot · Level {levelNumber(progress)}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <WauKite width={26} skin={progress.kiteSkin} />
            <span className="text-sm font-bold text-[#FFD9A0]">{KITE_SKINS.find((k) => k.id === progress.kiteSkin)?.name}</span>
          </div>
        </div>
      </header>

      <main className="flex flex-col gap-3 px-3.5 py-3.5">
        {school.pupils.length > 0 && (
          <Link to="/who" className="flex h-12 items-center justify-center gap-2 rounded-[18px] border-2 border-[#9CC5BE] bg-white font-bold no-underline">
            <Users size={20} aria-hidden="true" /> Not {progress.name}? Switch pupil
          </Link>
        )}
        <Link to="/avatar" className="flex h-14 items-center justify-center gap-2 rounded-[18px] bg-kite text-lg font-extrabold text-[#2E1A00] no-underline">
          <Palette size={22} aria-hidden="true" /> Avatar studio
        </Link>

        <ul className="grid grid-cols-3 gap-2 text-center">
          {stats.map(({ label, value, Icon }) => (
            <li key={label} className="rounded-[18px] bg-white px-1 py-2.5">
              <Icon size={20} className="mx-auto text-kite-deep" aria-hidden="true" />
              <p className="text-2xl font-extrabold leading-tight">{value}</p>
              <p className="text-xs text-soft">{label}</p>
            </li>
          ))}
        </ul>

        <section className="rounded-[20px] bg-white p-3.5">
          <h2 className="text-base font-extrabold">My kites</h2>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {KITE_SKINS.map((k) => (
              <div key={k.id} className={`flex w-[72px] flex-col items-center text-center text-[11px] font-bold leading-tight ${progress.owned.includes(k.id) ? '' : 'opacity-35'}`}>
                <WauKite width={36} skin={k.id} />
                {k.name}
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center gap-3 rounded-[20px] bg-white p-3.5">
          {online ? <Smartphone size={28} className="shrink-0 text-teal-mid" aria-hidden="true" /> : <WifiOff size={28} className="shrink-0 text-kite-deep" aria-hidden="true" />}
          <p className="flex-1 text-[13px] leading-snug text-soft">
            {isInstalled() ? 'Tip Out! is installed on this device. ' : ''}
            {online
              ? 'The app works offline too. Speech checking needs the internet; offline, a friend judges.'
              : 'You are offline. Practice still works: a friend judges your words.'}
          </p>
          {canInstall && (
            <button onClick={install} className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-teal-deep px-3 font-bold text-white">
              <Download size={18} aria-hidden="true" /> Install app
            </button>
          )}
        </section>

        <section className="rounded-[20px] bg-white p-3.5">
          <h2 className="text-base font-extrabold">For the teacher</h2>
          <Link to="/teacher" className="mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-kite font-bold text-[#2E1A00] no-underline">
            <GraduationCap size={20} aria-hidden="true" /> Teacher dashboard
          </Link>
          <Link to="/print" className="my-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-teal-deep font-bold text-white no-underline">
            <Printer size={20} aria-hidden="true" /> Print cube faces (QR)
          </Link>
          <p className="text-[13px] text-soft">
            Start fresh clears this pupil's coins, stars and badges on this device.{isGuest ? ' The demo button brings back the sample data.' : ''}
          </p>
          {confirm ? (
            <div className="mt-2 flex gap-2">
              <button onClick={() => { reset({ ...FRESH_PROGRESS, name: isGuest ? FRESH_PROGRESS.name : progress.name }); setConfirm(false) }} className="h-12 flex-1 rounded-xl bg-wau font-bold text-white">Yes, start fresh</button>
              <button onClick={() => setConfirm(false)} className="h-12 flex-1 rounded-xl border-2 border-[#9CC5BE] font-bold">Cancel</button>
            </div>
          ) : (
            <div className="mt-2 flex gap-2">
              <button onClick={() => setConfirm(true)} className="h-12 flex-1 rounded-xl border-2 border-wau font-bold text-[#A3182B]">Start fresh</button>
              {isGuest && <button onClick={() => reset(DEMO_PROGRESS)} className="h-12 flex-1 rounded-xl border-2 border-[#9CC5BE] font-bold">Load demo</button>}
            </div>
          )}
        </section>
      </main>
      <BottomNav />
    </div>
  )
}
