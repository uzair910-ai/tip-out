// Connects each web address (route) to a screen.
import { Navigate, Route, Routes } from 'react-router-dom'
import { LEVELS } from './content/words'
import { ProgressProvider, useProgress } from './lib/progress'
import { AvatarStudio } from './screens/AvatarStudio'
import { Badges } from './screens/Badges'
import { ComingSoon } from './screens/ComingSoon'
import { Home } from './screens/Home'
import { Learn } from './screens/Learn'
import { Me } from './screens/Me'
import { Practice } from './screens/Practice'
import { StopComplete } from './screens/StopComplete'

/** "Practise" opens the level for the pupil's current stop on the trail. */
function PractiseNow() {
  const { progress } = useProgress()
  const level = Math.min(progress.currentStop + 1, LEVELS.length)
  return <Navigate to={`/learn/${level}`} replace />
}

export default function App() {
  return (
    <ProgressProvider>
      <div className="mx-auto min-h-dvh max-w-[480px] bg-teal-light sm:shadow-[0_0_40px_rgba(15,76,92,0.15)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/practise" element={<PractiseNow />} />
          <Route path="/learn/:level" element={<Learn />} />
          <Route path="/practice/:level" element={<Practice />} />
          <Route path="/say/:word" element={<Practice />} />
          <Route path="/complete" element={<StopComplete />} />
          <Route path="/badges" element={<Badges />} />
          <Route path="/me" element={<Me />} />
          <Route path="/avatar" element={<AvatarStudio />} />
          <Route path="/scan" element={<ComingSoon title="Scan cube" phase={4} note="Roll the cube and scan the top face." />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </ProgressProvider>
  )
}
