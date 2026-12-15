// The pupil's avatar, drawn from simple SVG parts so every option combines.
import type { AvatarLook } from '../lib/progress'

export const SKIN_TONES = ['#F1C9A5', '#D9A06F', '#C98B5E', '#7A4A2E']
export const AVATAR_COLOURS = ['#2F6FD6', '#E9758F', '#3DBE8B', '#7B3FB5', '#FFFFFF']
export const SKIN_NAMES = ['Light', 'Tan', 'Brown', 'Dark brown']
export const COLOUR_NAMES = ['Blue', 'Pink', 'Green', 'Purple', 'White']
const UNIFORM = '#2F6FD6'
const INK = '#2B1B10'

interface Props {
  look: AvatarLook
  size?: number
  /** Show the round background behind the face */
  background?: boolean
  title?: string
}

export function Avatar({ look, size = 60, background = true, title }: Props) {
  const skin = SKIN_TONES[look.skin] ?? SKIN_TONES[1]
  const colour = AVATAR_COLOURS[look.colour] ?? AVATAR_COLOURS[0]
  const shirt = look.head === 'tudung' ? UNIFORM : colour

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {background && <circle cx="60" cy="60" r="60" fill="#FFE2B8" />}
      {/* batik cape behind the body */}
      {look.cape && (
        <g>
          <path d="M6 120 Q20 84 60 86 Q100 84 114 120z" fill="#7B3FB5" />
          <g fill="#F6A13A">
            <circle cx="22" cy="110" r="4" /><circle cx="98" cy="110" r="4" />
            <circle cx="34" cy="98" r="3" /><circle cx="86" cy="98" r="3" />
          </g>
        </g>
      )}
      {/* body / uniform */}
      <path d="M14 120 Q60 82 106 120z" fill={shirt} stroke={shirt === '#FFFFFF' ? '#CFE3DF' : 'none'} strokeWidth="2" />
      {/* tudung sits behind and around the face */}
      {look.head === 'tudung' && (
        <path d="M28 64 Q28 22 60 22 Q92 22 92 64 Q92 100 60 106 Q28 100 28 64z" fill={colour} stroke={colour === '#FFFFFF' ? '#CFE3DF' : 'none'} strokeWidth="2" />
      )}
      {/* neck + face */}
      {look.head !== 'tudung' && <rect x="52" y="78" width="16" height="16" fill={skin} />}
      <ellipse cx="60" cy="62" rx="21" ry="24" fill={skin} />
      {/* hair */}
      {look.head === 'hair' && (
        <path d="M38 58 Q36 34 60 34 Q84 34 82 58 Q76 44 60 44 Q46 44 38 58z" fill="#2A1A12" />
      )}
      {/* songkok: dark velvet cap */}
      {look.head === 'songkok' && (
        <path d="M38 46 L40 28 Q60 22 80 28 L82 46 Q60 40 38 46z" fill="#1E1E2A" />
      )}
      {/* cap with peak */}
      {look.head === 'cap' && (
        <g fill={colour}>
          <path d="M38 50 Q38 30 60 30 Q82 30 82 50z" />
          <path d="M60 48 Q80 44 94 52 Q80 54 60 52z" />
        </g>
      )}
      {look.head === 'plain' && (
        <path d="M40 52 Q42 38 60 38 Q78 38 80 52 Q72 44 60 44 Q48 44 40 52z" fill="#3A2418" />
      )}
      {/* face */}
      <circle cx="52" cy="60" r="3" fill={INK} />
      <circle cx="68" cy="60" r="3" fill={INK} />
      <path d="M52 71 Q60 78 68 71" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {look.buddy !== 'none' && <BuddyBadge buddy={look.buddy} />}
    </svg>
  )
}

/** Small buddy animal in the corner of the avatar. */
function BuddyBadge({ buddy }: { buddy: AvatarLook['buddy'] }) {
  return (
    <g transform="translate(86 84)">
      <circle cx="14" cy="14" r="15" fill="#FFFFFF" />
      {buddy === 'hornbill' && (
        <g>
          <circle cx="12" cy="15" r="8" fill="#1E1E2A" />
          <path d="M18 11 Q28 12 26 18 L18 17z" fill="#F6A13A" />
          <circle cx="11" cy="13" r="1.6" fill="#fff" />
        </g>
      )}
      {buddy === 'cat' && (
        <g fill="#F6A13A">
          <path d="M6 10 L8 3 L12 8z M22 10 L20 3 L16 8z" />
          <circle cx="14" cy="15" r="8" />
          <circle cx="11" cy="14" r="1.4" fill={INK} />
          <circle cx="17" cy="14" r="1.4" fill={INK} />
        </g>
      )}
      {buddy === 'turtle' && (
        <g>
          <ellipse cx="13" cy="16" rx="9" ry="6" fill="#126B3E" />
          <circle cx="24" cy="15" r="3" fill="#3DBE8B" />
        </g>
      )}
      {buddy === 'tapir' && (
        <g>
          <ellipse cx="14" cy="15" rx="10" ry="7" fill="#1E1E2A" />
          <rect x="9" y="12" width="10" height="7" rx="3" fill="#FFFFFF" />
        </g>
      )}
    </g>
  )
}
