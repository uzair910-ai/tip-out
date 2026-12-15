// Connects each web address (route) to a screen.
import { Route, Routes } from 'react-router-dom'
import { ComingSoon } from './screens/ComingSoon'
import { Home } from './screens/Home'

export default function App() {
  return (
    <div className="mx-auto min-h-dvh max-w-[480px] bg-teal-light sm:shadow-[0_0_40px_rgba(15,76,92,0.15)]">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/practise" element={<ComingSoon title="Practise" phase={2} note="Learn how to say it, then practise with the magic mirror." />} />
        <Route path="/badges" element={<ComingSoon title="Badges" phase={3} note="Collect badges as your wau flies across Malaysia." />} />
        <Route path="/me" element={<ComingSoon title="Me" phase={3} note="Your avatar, coins and kite skins." />} />
        <Route path="/avatar" element={<ComingSoon title="Avatar studio" phase={3} note="Choose your look and your buddy." />} />
        <Route path="/scan" element={<ComingSoon title="Scan cube" phase={4} note="Roll the cube and scan the top face." />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}
