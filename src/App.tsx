// Connects each web address (route) to a screen.
import { Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom'
import { findItem, LEVELS } from './content/words'
import { ProgressProvider, useProgress } from './lib/progress'
import { SchoolProvider } from './lib/school'
import { TeacherLockProvider } from './lib/teacherLock'
import { AvatarStudio } from './screens/AvatarStudio'
import { Badges } from './screens/Badges'
import { Home } from './screens/Home'
import { Learn } from './screens/Learn'
import { Me } from './screens/Me'
import { Practice } from './screens/Practice'
import { PrintCubes } from './screens/PrintCubes'
import { Scan } from './screens/Scan'
import { StopComplete } from './screens/StopComplete'
import { TestRunner } from './screens/TestRunner'
import { WhoIsPlaying } from './screens/WhoIsPlaying'
import { Dashboard } from './screens/teacher/Dashboard'
import { Project } from './screens/teacher/Project'
import { Report } from './screens/teacher/Report'
import { TeacherGate } from './screens/teacher/TeacherGate'

/** "Practise" opens the level for the pupil's current stop on the trail. */
function PractiseNow() {
  const { progress } = useProgress()
  const level = Math.min(progress.currentStop + 1, LEVELS.length)
  return <Navigate to={`/learn/${level}`} replace />
}

/** A scanned cube face: learn how to say it first, then practise it. */
function CubeFace() {
  const word = decodeURIComponent(useParams().word ?? '')
  const match = findItem(word)
  if (!match) return <Navigate to="/scan" replace />
  return <Navigate to={`/learn/${match.level.id}?word=${encodeURIComponent(match.item.text)}`} replace />
}

/** Phone-sized column for the pupil screens (centred on a laptop). */
function PhoneLayout() {
  return (
    <div className="mx-auto min-h-dvh max-w-[480px] bg-teal-light sm:shadow-[0_0_40px_rgba(15,76,92,0.15)]">
      <Outlet />
    </div>
  )
}

export default function App() {
  return (
    <SchoolProvider>
    <TeacherLockProvider>
    <ProgressProvider>
      <Routes>
        <Route element={<PhoneLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/practise" element={<PractiseNow />} />
          <Route path="/learn/:level" element={<Learn />} />
          <Route path="/practice/:level" element={<Practice />} />
          <Route path="/say/:word" element={<Practice />} />
          <Route path="/cube/:word" element={<CubeFace />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/complete" element={<StopComplete />} />
          <Route path="/badges" element={<Badges />} />
          <Route path="/me" element={<Me />} />
          <Route path="/avatar" element={<AvatarStudio />} />
          <Route path="/who" element={<WhoIsPlaying />} />
          <Route element={<TeacherGate />}>
            <Route path="/test/:kind/:pupilId" element={<TestRunner />} />
          </Route>
          <Route path="*" element={<Home />} />
        </Route>
        {/* Teacher pages use the full width */}
        <Route path="/print" element={<PrintCubes />} />
        <Route element={<TeacherGate />}>
          <Route path="/teacher" element={<Dashboard />} />
          <Route path="/teacher/:classId" element={<Dashboard />} />
          <Route path="/teacher/project/:classId" element={<Project />} />
          <Route path="/teacher/report/:classId" element={<Report />} />
        </Route>
      </Routes>
    </ProgressProvider>
    </TeacherLockProvider>
    </SchoolProvider>
  )
}
