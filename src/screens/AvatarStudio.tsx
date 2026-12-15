// Avatar studio (canvas row 4, restyled in the Tip Out! look).
// Changes show in the preview straight away; Save keeps them.
// Locked items are bought with coins.
import { Check, ChevronLeft, Coins, Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AVATAR_COLOURS, Avatar, COLOUR_NAMES, SKIN_NAMES, SKIN_TONES } from '../components/Avatar'
import { WauKite } from '../components/WauKite'
import { KITE_SKINS, SHOP_ITEMS } from '../content/rewards'
import { useProgress, type AvatarLook, type Buddy, type HeadStyle, type SkinTone } from '../lib/progress'

const HEADS: [HeadStyle, string][] = [['tudung', 'Tudung'], ['songkok', 'Songkok'], ['cap', 'Cap'], ['hair', 'Hair'], ['plain', 'Plain']]
const BUDDIES: { id: Buddy; label: string; full: string; shop?: string }[] = [
  { id: 'none', label: 'None', full: 'No buddy' },
  { id: 'hornbill', label: 'Hornbill', full: 'Kenny the hornbill' },
  { id: 'cat', label: 'Cat', full: 'Comel the cat' },
  { id: 'turtle', label: 'Turtle', full: 'Tuti the turtle', shop: 'buddy-turtle' },
  { id: 'tapir', label: 'Tapir', full: 'Pak Belang the tapir', shop: 'buddy-tapir' },
]

interface Locked { id: string; name: string; price: number }

const ring = (on: boolean) => (on ? 'border-4 border-kite' : 'border-2 border-[#CFE3DF]')

export function AvatarStudio() {
  const navigate = useNavigate()
  const { progress, update } = useProgress()
  const [look, setLook] = useState<AvatarLook>(progress.avatar)
  const [kite, setKite] = useState(progress.kiteSkin)
  const [wantToBuy, setWantToBuy] = useState<Locked | null>(null)
  const [saved, setSaved] = useState(false)

  const owns = (id: string) => progress.owned.includes(id)
  const change = (c: Partial<AvatarLook>) => { setLook((l) => ({ ...l, ...c })); setSaved(false) }
  const cape = SHOP_ITEMS.find((i) => i.id === 'cape-batik')!

  function buy(item: Locked) {
    if (progress.coins < item.price || owns(item.id)) return
    update((p) => ({ coins: p.coins - item.price, owned: [...p.owned, item.id] }))
    setWantToBuy(null)
  }

  function save() {
    // Only keep things the pupil owns.
    const buddy = BUDDIES.find((b) => b.id === look.buddy)
    const safeLook = {
      ...look,
      buddy: buddy?.shop && !owns(buddy.shop) ? progress.avatar.buddy : look.buddy,
      cape: look.cape && owns('cape-batik'),
    }
    update({ avatar: safeLook, kiteSkin: owns(kite) ? kite : progress.kiteSkin })
    setSaved(true)
    window.setTimeout(() => navigate(-1), 500)
  }

  const buddyInfo = BUDDIES.find((b) => b.id === look.buddy) ?? BUDDIES[0]
  const pending = wantToBuy ?? (owns(cape.id) ? null : { id: cape.id, name: cape.name, price: cape.price })
  const kiteName = KITE_SKINS.find((k) => k.id === kite)?.name

  return (
    <div className="flex min-h-dvh flex-col gap-2.5 px-3.5 pt-[max(16px,env(safe-area-inset-top))] pb-[max(18px,env(safe-area-inset-bottom))]">
      <header className="flex items-center gap-2.5">
        <Link to="/" aria-label="Back to home" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white text-teal-deep">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
        </Link>
        <h1 className="flex-1 text-[22px] font-extrabold">Avatar studio</h1>
        <span className="flex items-center gap-1 rounded-full bg-kite px-3 py-0.5 text-[15px] font-bold text-[#3A2200]">
          <Coins size={15} aria-hidden="true" /> {progress.coins} coins
        </span>
      </header>

      {/* Live preview */}
      <section className="flex items-center gap-3 rounded-[26px] bg-teal-deep p-3 text-white">
        <Avatar look={look} size={150} title="Your avatar preview" />
        <div className="flex flex-1 flex-col gap-1">
          <div>
            <p className="text-[13px] font-bold text-teal-pale">NAME</p>
            <p className="text-[22px] font-extrabold leading-tight">{progress.name}</p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-teal-pale">BUDDY</p>
            <p className="text-lg font-bold leading-tight text-kite">{buddyInfo.full}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <WauKite width={30} skin={kite} />
            <p className="text-sm font-bold text-teal-pale">{kiteName}</p>
          </div>
        </div>
      </section>

      <h2 className="px-1 text-base font-extrabold">Skin</h2>
      <div className="flex gap-2.5">
        {SKIN_TONES.map((c, i) => (
          <button
            key={c}
            aria-label={SKIN_NAMES[i]}
            aria-pressed={look.skin === i}
            onClick={() => change({ skin: i as SkinTone })}
            className={`h-[52px] w-[52px] rounded-full ${ring(look.skin === i)}`}
            style={{ background: c }}
          />
        ))}
      </div>

      <h2 className="px-1 text-base font-extrabold">Head</h2>
      <div className="grid grid-cols-5 gap-2">
        {HEADS.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={look.head === id}
            onClick={() => change({ head: id })}
            className={`h-14 rounded-2xl bg-white text-sm font-bold ${ring(look.head === id)} ${look.head === id ? 'text-teal-ink' : 'text-soft'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <h2 className="px-1 text-base font-extrabold">{look.head === 'tudung' ? 'Tudung colour' : 'Uniform colour'}</h2>
      <div className="flex gap-2.5">
        {AVATAR_COLOURS.map((c, i) => (
          <button
            key={c}
            aria-label={COLOUR_NAMES[i]}
            aria-pressed={look.colour === i}
            onClick={() => change({ colour: i })}
            className={`h-[52px] w-[52px] rounded-[14px] ${ring(look.colour === i)}`}
            style={{ background: c }}
          />
        ))}
      </div>

      <h2 className="px-1 text-base font-extrabold">Buddy</h2>
      <div className="grid grid-cols-5 gap-2">
        {BUDDIES.map((b) => {
          const locked = !!b.shop && !owns(b.shop)
          const item = SHOP_ITEMS.find((s) => s.id === b.shop)
          return (
            <button
              key={b.id}
              aria-pressed={look.buddy === b.id}
              onClick={() => {
                change({ buddy: b.id })
                setWantToBuy(locked && item ? { id: item.id, name: item.name, price: item.price } : null)
              }}
              className={`relative flex h-14 flex-col items-center justify-center rounded-2xl bg-white text-[13px] font-bold ${ring(look.buddy === b.id)}`}
            >
              {locked && <Lock size={13} className="absolute top-1 right-1 text-soft" aria-label="locked" />}
              {b.label}
              {locked && <span className="text-[11px] text-kite-deep">{item?.price}</span>}
            </button>
          )
        })}
      </div>

      <h2 className="px-1 text-base font-extrabold">Kite and extras</h2>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {KITE_SKINS.map((k) => {
          const locked = !owns(k.id)
          return (
            <button
              key={k.id}
              aria-label={`${k.name}${locked ? `, locked, ${k.price} coins` : ''}`}
              aria-pressed={kite === k.id}
              onClick={() => {
                setKite(k.id)
                setSaved(false)
                setWantToBuy(locked ? { id: k.id, name: `${k.name} kite`, price: k.price } : null)
              }}
              className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white ${ring(kite === k.id)}`}
            >
              <WauKite width={34} skin={k.id} className={locked ? 'opacity-40' : ''} />
              {locked && <Lock size={13} className="absolute top-1 right-1 text-soft" aria-hidden="true" />}
            </button>
          )
        })}
        <button
          aria-pressed={look.cape}
          onClick={() => {
            change({ cape: !look.cape })
            setWantToBuy(owns(cape.id) ? null : { id: cape.id, name: cape.name, price: cape.price })
          }}
          className={`relative flex h-16 shrink-0 items-center justify-center rounded-2xl bg-white px-3 text-[13px] font-bold ${ring(look.cape)}`}
        >
          {!owns(cape.id) && <Lock size={13} className="absolute top-1 right-1 text-soft" aria-hidden="true" />}
          Batik cape
        </button>
      </div>

      {/* Buy + Save */}
      <div className="sticky bottom-0 mt-auto flex gap-2.5 bg-teal-light pt-1">
        {pending ? (
          <div className="flex flex-1 items-center gap-2 rounded-2xl border-2 border-dashed border-[#9CC5BE] bg-white px-3 py-1.5">
            <Lock size={18} className="shrink-0 text-soft" aria-hidden="true" />
            <p className="flex-1 text-[13px] leading-tight text-soft">{pending.name} · {pending.price} coins</p>
            <button
              onClick={() => buy(pending)}
              disabled={progress.coins < pending.price}
              className="h-12 rounded-xl bg-teal-deep px-3 text-sm font-bold text-white disabled:bg-locked disabled:text-locked-ink"
            >
              {progress.coins < pending.price ? `Need ${pending.price - progress.coins}` : 'Buy'}
            </button>
          </div>
        ) : (
          <div className="flex flex-1 items-center rounded-2xl bg-white px-3 text-[13px] text-soft">Everything here is yours!</div>
        )}
        <button
          onClick={save}
          className="flex h-14 w-[120px] items-center justify-center gap-1 rounded-2xl bg-kite text-lg font-extrabold text-[#2E1A00]"
        >
          {saved && <Check size={20} aria-hidden="true" />}
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  )
}
