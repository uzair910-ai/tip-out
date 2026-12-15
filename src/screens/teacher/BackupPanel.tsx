// Save / load a backup file, for moving to a new device or combining
// results from several tablets. Shown in the teacher dashboard.
import { FolderOpen, Save, X } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  lastBackupDate, mergeBackup, readBackup, replaceWithBackup, saveBackup, summariseBackup, type BackupFile,
} from '../../lib/backup'

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null

export function BackupPanel({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const input = useRef<HTMLInputElement>(null)
  const [last, setLast] = useState(lastBackupDate)
  const [chosen, setChosen] = useState<BackupFile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function pick(file: File | undefined) {
    if (!file) return
    setError(null)
    try {
      setChosen(await readBackup(file))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'This file could not be read.')
    }
  }

  async function load(how: 'replace' | 'add') {
    if (!chosen) return
    setBusy(true)
    try {
      await (how === 'replace' ? replaceWithBackup(chosen) : mergeBackup(chosen))
      window.location.hash = '#/teacher'
      window.location.reload()
    } catch {
      setBusy(false)
      setError('The backup could not be loaded. Nothing was changed.')
    }
  }

  const dark = tone === 'dark'
  const button = dark
    ? 'flex h-11 items-center gap-2 rounded-xl bg-teal-mid px-3 font-bold text-white'
    : 'flex h-12 items-center gap-2 rounded-xl border-2 border-teal-deep px-4 font-bold text-teal-ink'
  const info = chosen ? summariseBackup(chosen) : null

  return (
    <div className="flex flex-col gap-2">
      {dark && (
        <button onClick={async () => { await saveBackup(); setLast(lastBackupDate()) }} className={button}>
          <Save size={18} aria-hidden="true" /> Save backup file
        </button>
      )}
      <button onClick={() => input.current?.click()} className={button}>
        <FolderOpen size={18} aria-hidden="true" /> Load backup file
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }}
      />
      {dark && (
        <p className={`text-xs ${last ? 'text-teal-pale' : 'font-bold text-[#FFD9A0]'}`}>
          {last ? `Last backup: ${when(last)}` : 'No backup saved from this device yet.'}
        </p>
      )}
      {error && !chosen && <p role="alert" className="rounded-lg bg-[#FDE3E6] px-2 py-1 text-sm font-bold text-[#A3182B]">{error}</p>}

      {chosen && info && (
        <div role="dialog" aria-modal="true" aria-labelledby="backup-title" className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3A44]/60 p-4">
          <div className="w-full max-w-md rounded-[24px] bg-white p-5 text-teal-ink">
            <div className="flex items-start gap-2">
              <h2 id="backup-title" className="flex-1 text-2xl font-extrabold">Load this backup?</h2>
              <button onClick={() => { setChosen(null); setError(null) }} aria-label="Cancel" className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-light">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <p className="text-soft">Saved {when(info.created) ?? 'on an unknown date'}{info.sample ? ' · includes a SAMPLE class' : ''}</p>
            <ul className="my-3 grid grid-cols-2 gap-2 text-center">
              {[
                ['classes', info.classes], ['pupils', info.pupils], ['tests', info.tests], ['practice tries', info.tries],
              ].map(([label, n]) => (
                <li key={label} className="rounded-xl bg-teal-light py-2">
                  <p className="text-2xl font-extrabold leading-tight">{n}</p>
                  <p className="text-sm text-soft">{label}</p>
                </li>
              ))}
            </ul>
            <button disabled={busy} onClick={() => load('add')} className="w-full rounded-[16px] bg-teal-deep px-4 py-2.5 text-left text-white disabled:opacity-50">
              <span className="block text-lg font-extrabold">Add to this device</span>
              <span className="block text-sm text-teal-pale">Keeps everything here and adds the backup. Use this to combine tablets.</span>
            </button>
            <button disabled={busy} onClick={() => load('replace')} className="mt-2 w-full rounded-[16px] border-2 border-wau px-4 py-2.5 text-left disabled:opacity-50">
              <span className="block text-lg font-extrabold text-[#A3182B]">Replace everything here</span>
              <span className="block text-sm text-soft">This device becomes exactly like the backup. Results here that are not in the backup are deleted.</span>
            </button>
            {error && <p role="alert" className="mt-2 text-sm font-bold text-[#A3182B]">{error}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
