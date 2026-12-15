// Teacher PIN: an optional 4-digit PIN that keeps pupils out of the teacher
// dashboard, tests and reports. Only a scrambled form (hash) of the PIN is
// saved on the device. This is a classroom lock, not strong security.
import { del, get, set } from 'idb-keyval'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

const KEY = 'tipout.teacher.v1'
const SESSION = 'tipout.unlocked' // sessionStorage: unlocked until the app is closed
export const PIN_LENGTH = 4
const MAX_TRIES = 5
const WAIT_SECONDS = 30

interface LockData {
  salt: string
  pinHash: string
  recoveryHash: string
}

async function hash(text: string, salt: string): Promise<string> {
  const input = `${salt}:${text}`
  if (globalThis.crypto?.subtle) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
    return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  // Plain http (e.g. a dev preview on Wi-Fi) has no crypto.subtle: simple fallback.
  let h = 2166136261
  for (let i = 0; i < input.length; i++) h = Math.imul(h ^ input.charCodeAt(i), 16777619)
  return `fnv-${(h >>> 0).toString(16)}`
}

function randomText(length: number, alphabet: string): string {
  const values = new Uint32Array(length)
  crypto.getRandomValues(values)
  return [...values].map((v) => alphabet[v % alphabet.length]).join('')
}

/** 8 letters and digits that are hard to mix up, shown as ABCD-EFGH. */
export const normaliseCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '')

function readSession(): boolean {
  try { return sessionStorage.getItem(SESSION) === '1' } catch { return false }
}
function writeSession(on: boolean) {
  try { if (on) sessionStorage.setItem(SESSION, '1'); else sessionStorage.removeItem(SESSION) } catch { /* private mode */ }
}

interface LockStore {
  hasPin: boolean
  unlocked: boolean
  /** Seconds to wait after too many wrong PINs (0 = can try now) */
  waitSeconds: number
  unlock: (pin: string) => Promise<boolean>
  lock: () => void
  /** Sets or changes the PIN; returns the new recovery code to write down. */
  setPin: (pin: string) => Promise<string>
  removePin: () => Promise<void>
  /** Forgotten PIN: the recovery code removes the PIN. */
  recover: (code: string) => Promise<boolean>
}

const LockContext = createContext<LockStore | null>(null)

export function TeacherLockProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<LockData | null | undefined>(undefined) // undefined = loading
  const [unlocked, setUnlocked] = useState(readSession)
  const [wrong, setWrong] = useState(0)
  const [waitUntil, setWaitUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    get<LockData>(KEY).then((d) => setData(d ?? null)).catch(() => setData(null))
  }, [])

  // Count down while waiting after too many wrong tries.
  useEffect(() => {
    if (waitUntil <= now) return
    const t = window.setTimeout(() => setNow(Date.now()), 1000)
    return () => window.clearTimeout(t)
  }, [waitUntil, now])

  const waitSeconds = Math.max(0, Math.ceil((waitUntil - now) / 1000))

  const unlock = useCallback(async (pin: string) => {
    if (!data || Date.now() < waitUntil) return false
    if ((await hash(pin, data.salt)) === data.pinHash) {
      setWrong(0)
      setUnlocked(true)
      writeSession(true)
      return true
    }
    const tries = wrong + 1
    setWrong(tries)
    if (tries >= MAX_TRIES) {
      setWrong(0)
      const t = Date.now()
      setNow(t)
      setWaitUntil(t + WAIT_SECONDS * 1000)
    }
    return false
  }, [data, wrong, waitUntil])

  const lock = useCallback(() => {
    setUnlocked(false)
    writeSession(false)
  }, [])

  const setPin = useCallback(async (pin: string) => {
    const salt = randomText(16, 'abcdefghijklmnopqrstuvwxyz0123456789')
    const code = randomText(8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789')
    const next: LockData = { salt, pinHash: await hash(pin, salt), recoveryHash: await hash(code, salt) }
    await set(KEY, next)
    setData(next)
    setUnlocked(true)
    writeSession(true)
    return `${code.slice(0, 4)}-${code.slice(4)}`
  }, [])

  const removePin = useCallback(async () => {
    await del(KEY)
    setData(null)
  }, [])

  const recover = useCallback(async (code: string) => {
    if (!data) return false
    if ((await hash(normaliseCode(code), data.salt)) !== data.recoveryHash) return false
    await removePin()
    setUnlocked(true)
    writeSession(true)
    return true
  }, [data, removePin])

  if (data === undefined) return null
  return (
    <LockContext.Provider value={{ hasPin: data !== null, unlocked: data === null || unlocked, waitSeconds, unlock, lock, setPin, removePin, recover }}>
      {children}
    </LockContext.Provider>
  )
}

export function useTeacherLock(): LockStore {
  const store = useContext(LockContext)
  if (!store) throw new Error('useTeacherLock must be used inside TeacherLockProvider')
  return store
}
