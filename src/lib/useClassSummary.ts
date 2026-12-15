// Loads everything the teacher pages need for one class and summarises it.
import { useEffect, useState } from 'react'
import { STOPS } from '../content/words'
import { allAttempts, type Attempt } from './attempts'
import { useSchool } from './school'
import { loadProgress, summariseClass, type ClassSummary } from './stats'

export function useClassSummary(classId: string | undefined) {
  const { school } = useSchool()
  const cls = school.classes.find((c) => c.id === classId)
  const pupils = school.pupils.filter((p) => p.classId === classId)
  const [loaded, setLoaded] = useState<{ attempts: Attempt[]; progress: Awaited<ReturnType<typeof loadProgress>> } | null>(null)
  const pupilKey = pupils.map((p) => p.id).join(',')

  useEffect(() => {
    let live = true
    const list = school.pupils.filter((p) => p.classId === classId)
    Promise.all([allAttempts(), loadProgress(list)]).then(([attempts, progress]) => {
      if (live) setLoaded({ attempts, progress })
    })
    return () => { live = false }
    // Reload when the pupils or tests change
  }, [classId, pupilKey, school.tests.length, school.pupils])

  const summary: ClassSummary | null =
    cls && loaded ? summariseClass(pupils, school.tests, loaded.attempts, loaded.progress, STOPS.length) : null
  return { cls, pupils, summary, attempts: loaded?.attempts ?? [], tests: school.tests }
}
