// =====================================================================
// Tip Out! QR cubes. Each cube has 6 faces, one word or sentence per face.
// The cubes are made from the word lists in words.ts: a level with more
// than 6 words gets several cubes (A, B, C...). A teacher can also add
// their own cube to EXTRA_CUBES below.
// =====================================================================

import { LEVELS, type PracticeItem } from './words'

export interface Cube {
  id: string
  name: string
  /** Level this cube belongs to (0 = mixed) */
  level: number
  faces: PracticeItem[] // always 6
}

const LETTERS = 'ABCDEFGH'

function itemsOf(levelId: number): PracticeItem[] {
  return LEVELS.find((l) => l.id === levelId)?.items ?? []
}

/** Splits a list into cubes of 6, topping up the last cube from the start. */
function cubesFrom(id: string, name: string, level: number, items: PracticeItem[]): Cube[] {
  const count = Math.max(1, Math.ceil(items.length / 6))
  return Array.from({ length: count }, (_, c) => {
    const faces: PracticeItem[] = []
    for (let i = 0; i < 6; i++) faces.push(items[(c * 6 + i) % items.length])
    return {
      id: count > 1 ? `${id}-${LETTERS[c].toLowerCase()}` : id,
      name: count > 1 ? `${name} · Cube ${LETTERS[c]}` : name,
      level,
      faces,
    }
  })
}

const pick = (levelId: number, text: string) => itemsOf(levelId).find((i) => i.text === text)!

/** A mixed cube for the very first lesson. */
const STARTER: Cube = {
  id: 'starter',
  name: 'Starter mix',
  level: 0,
  faces: [pick(1, 'three'), pick(1, 'thank'), pick(1, 'bath'), pick(2, 'this'), pick(2, 'mother'), pick(2, 'they')],
}

/** Teachers: add your own cubes here, with exactly 6 faces each. */
const EXTRA_CUBES: Cube[] = []

export const CUBES: Cube[] = [
  STARTER,
  ...cubesFrom('level-1', 'Level 1: Tongue tip', 1, itemsOf(1)),
  ...cubesFrom('level-2', 'Level 2: Buzzy', 2, itemsOf(2)),
  ...cubesFrom('level-3', 'Level 3: Sound twins', 3, itemsOf(3)),
  // Sentences and the boss twister share one cube.
  ...cubesFrom('level-4-5', 'Levels 4 and 5: Sentences and boss', 4, [...itemsOf(4), ...itemsOf(5)]),
  ...EXTRA_CUBES,
]

/** The web link stored in a face's QR code. Opening it starts that challenge. */
export function faceLink(appAddress: string, item: PracticeItem): string {
  return `${appAddress}#/cube/${encodeURIComponent(item.text)}`
}

/**
 * Reads a scanned QR code. Accepts a Tip Out! face link, or just the plain
 * word ("three"), so teachers can make QR codes with any free QR maker.
 * Returns the word or sentence, or null if it is not a Tip Out! code.
 */
export function readScannedCode(raw: string): string | null {
  const text = raw.trim()
  const marker = '#/cube/'
  const at = text.indexOf(marker)
  if (at >= 0) {
    try {
      return decodeURIComponent(text.slice(at + marker.length).split(/[?#]/)[0])
    } catch {
      return null
    }
  }
  if (/^https?:\/\//i.test(text)) return null // some other website
  return text.length > 0 && text.length < 80 ? text : null
}
