// "Install app" support. Chrome on Android offers to install the app with a
// beforeinstallprompt event; we keep it so the Me screen can show a button.
import { useSyncExternalStore } from 'react'

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

export function startInstallListener() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
  // Ask the browser to keep saved results even when the device is low on space.
  navigator.storage?.persist?.().catch(() => {})
}

/** True when the app is already running as an installed app. */
export const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

export function useInstallPrompt() {
  const canInstall = useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l) },
    () => deferred !== null,
  )
  async function install() {
    if (!deferred) return
    await deferred.prompt()
    await deferred.userChoice.catch(() => null)
    deferred = null
    notify()
  }
  return { canInstall, install }
}

/** Online / offline, kept up to date. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (l) => {
      window.addEventListener('online', l)
      window.addEventListener('offline', l)
      return () => { window.removeEventListener('online', l); window.removeEventListener('offline', l) }
    },
    () => navigator.onLine,
  )
}
