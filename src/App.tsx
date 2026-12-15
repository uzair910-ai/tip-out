// Connects each web address (route) to a screen.
import { Navigate, Route, Routes } from 'react-router-dom'
import { LEVELS } from './content/words'
import { useProgress } from './lib/progress'
import { ComingSoon } from './screens/ComingSoon'
import { Home } from './screens/Home'
import { Learn } from './screens/Learn'
import { Practice } from './screens/Practice'

/** "Practise" opens the level for the pupil's current stop on the trail. */
function PractiseNow() {
  const { progress, loaded } = useProgress()
  if (!loaded) return null
  const level = Math.min(progress.currentStop + 1, LEVELS.length)
  return <Navigate to={`/learn/${level}`} replace />
}

export default function App() {
  return (
    <div className="mx-auto min-h-dvh max-w-[480px] bg-teal-light sm:shadow-[0_0_40px_rgba(15,76,92,0.15)]">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/practise" element={<PractiseNow />} />
        <Route path="/learn/:level" element={<Learn />} />
        <Route path="/practice/:level" element={<Practice />} />
        <Route path="/show-me/:level/:word" element={<ComingSoon title="Show me" phase={3} note="A picture that shows how to fix your tongue." />} />
        <Route path="/badges" element={<ComingSoon title="Badges" phase={3} note="Collect badges as your wau flies across Malaysia." />} />
        <Route path="/me" element={<ComingSoon title="Me" phase={3} note="Your avatar, coins and kite skins." />} />
        <Route path="/avatar" element={<ComingSoon title="Avatar studio" phase={3} note="Choose your look and your buddy." />} />
        <Route path="/scan" element={<ComingSoon title="Scan cube" phase={4} note="Roll the cube and scan the top face." />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}
