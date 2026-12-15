import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { startInstallListener } from './lib/install'

startInstallListener()

// HashRouter keeps screen addresses after a "#", which works on free
// hosting like GitHub Pages without extra server setup.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
