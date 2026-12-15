// "Who's playing?": the pupil taps their name so their progress is saved
// under their own name on this shared device.
import { GraduationCap, Plane } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { ReadAloudButton } from '../components/ReadAloudButton'
import { TokWauFace } from '../components/TokWau'
import { FRESH_PROGRESS, type Progress } from '../lib/progress'
import { useSchool } from '../lib/school'
import { loadProgress } from '../lib/stats'

export function WhoIsPlaying() {
  const { school, setActive } = useSchool()
  const navigate = useNavigate()
  const [looks, setLooks] = useState<Record<string, Progress | undefined>>({})
  const [classId, setClassId] = useState(() => {
    const active = school.pupils.find((p) => p.id === school.activePupilId)
    return active?.classId ?? school.classes[0]?.id ?? ''
  })

  useEffect(() => {
    loadProgress(school.pupils).then(setLooks)
  }, [school.pupils])

  function choose(id: string) {
    setActive(id)
    navigate('/', { replace: true })
  }

  const pupils = school.pupils.filter((p) => p.classId === classId)

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="rounded-b-[28px] bg-teal-deep px-4 pt-[max(18px,env(safe-area-inset-top))] pb-4 text-white">
        <div className="flex items-center gap-3">
          <h1 className="flex-1 text-[28px] font-extrabold leading-tight">Who is flying today?</h1>
          <ReadAloudButton text="Who is flying today? Tap your name." label="Read aloud" />
        </div>
        <p className="text-teal-pale">Tap your name. Your coins and stars are saved for you.</p>
        {school.classes.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Class">
            {school.classes.map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={c.id === classId}
                onClick={() => setClassId(c.id)}
                className={`h-11 shrink-0 rounded-full px-4 font-bold ${c.id === classId ? 'bg-kite text-[#2E1A00]' : 'bg-teal-mid text-white'}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="flex flex-1 flex-col gap-3 px-3.5 py-3.5">
        {pupils.length === 0 ? (
          <p className="rounded-[20px] bg-white p-4 text-center text-soft">No pupils in this class yet. Your teacher can add names on the dashboard.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2.5">
            {pupils.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => choose(p.id)}
                  className={`flex w-full flex-col items-center gap-1 rounded-[20px] bg-white px-1 pt-2.5 pb-2 font-extrabold active:scale-95 transition-transform ${p.id === school.activePupilId ? 'ring-4 ring-kite' : ''}`}
                >
                  <Avatar look={(looks[p.id] ?? FRESH_PROGRESS).avatar} size={62} />
                  <span className="w-full truncate text-[17px] leading-tight">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <section className="mt-auto flex items-center gap-3 rounded-[20px] bg-teal-deep px-3.5 py-2.5 text-white">
          <TokWauFace />
          <p className="flex-1 text-[15px] leading-snug">
            <b className="text-kite">Tok Wau:</b> Find your name, pilot. Then tip out, blow, and take off!
          </p>
        </section>

        <div className="flex gap-2">
          <button
            onClick={() => choose('guest')}
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-[18px] border-2 border-[#9CC5BE] bg-white font-bold"
          >
            <Plane size={20} aria-hidden="true" /> Guest (demo)
          </button>
          <Link
            to="/teacher"
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-[18px] bg-teal-deep font-bold text-white no-underline"
          >
            <GraduationCap size={20} aria-hidden="true" /> Teacher
          </Link>
        </div>
      </main>
    </div>
  )
}
