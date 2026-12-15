// =====================================================================
// Tip Out! content file
// Teachers: you can add or change words here. Keep the same pattern:
// each word goes inside quotes, followed by a comma.
// =====================================================================

export type SoundTarget = 'th-voiceless' | 'th-voiced' // /θ/ or /ð/

export interface PracticeItem {
  /** What the pupil must say */
  text: string
  /** The common wrong version, e.g. "tree" for "three" (optional) */
  partner?: string
  /** Which "th" sound it practises */
  sound: SoundTarget
}

export interface Level {
  id: number
  name: string
  /** The trail stop this level unlocks on the kite journey */
  stop: string
  items: PracticeItem[]
  /** Wind (percent) per correct try, if different from WIND_PER_CORRECT */
  windPerCorrect?: number
}

/** The five stops on the kite trail across Malaysia, in order. */
export const STOPS = ['Kampung', 'Sawah', 'Pantai', 'Bukit', 'Menara'] as const

const t = (text: string, partner?: string): PracticeItem => ({ text, partner, sound: 'th-voiceless' })
const d = (text: string, partner?: string): PracticeItem => ({ text, partner, sound: 'th-voiced' })

export const LEVELS: Level[] = [
  {
    id: 1,
    name: 'Tongue tip /θ/',
    stop: 'Kampung',
    items: [
      t('think', 'tink'), t('three', 'tree'), t('thumb', 'tum'), t('thank', 'tank'),
      t('thin', 'tin'), t('thick', 'tick'), t('thirsty'), t('Thursday'), t('thunder'),
      t('throw'), t('bathroom'), t('birthday'), t('nothing'), t('toothbrush'),
      t('bath', 'bat'), t('teeth', 'teet'), t('mouth'), t('month'), t('path', 'pat'),
    ],
  },
  {
    id: 2,
    name: 'Buzzy /ð/',
    stop: 'Sawah',
    items: [
      d('this', 'dis'), d('that', 'dat'), d('the', 'da'), d('these', 'dese'), d('they', 'day'),
      d('there', 'dare'), d('mother', 'mudder'), d('father', 'fadder'), d('brother', 'brudder'),
      d('together'), d('weather'),
    ],
  },
  {
    id: 3,
    name: 'Sound twins',
    stop: 'Pantai',
    items: [
      // /θ/ vs /t/
      t('three', 'tree'), t('thank', 'tank'), t('thin', 'tin'), t('thick', 'tick'),
      t('thought', 'taught'), t('bath', 'bat'), t('path', 'pat'), t('both', 'boat'),
      // /ð/ vs /d/
      d('they', 'day'), d('then', 'den'), d('though', 'dough'), d('there', 'dare'), d('those', 'doze'),
    ],
  },
  {
    id: 4,
    name: 'Sentence sprint',
    stop: 'Bukit',
    windPerCorrect: 15, // sentences are harder, so each one adds more wind
    items: [
      t('Thank you, Mother.'),
      t('I think it is Thursday.'),
      d("This is my brother's birthday."),
      d('They brush their teeth together.'),
    ],
  },
  {
    id: 5,
    name: 'Boss tongue twister',
    stop: 'Menara',
    windPerCorrect: 25, // the boss twister: 4 good tries fill the tank
    items: [t('Three thin thieves thought a thousand thoughts.')],
  },
]

/** Fixed 10-word list for the pre-test and post-test. Do not change it mid-study. */
export const TEST_WORDS = [
  'three', 'thank', 'thin', 'bath', 'teeth',
  'this', 'they', 'mother', 'brother', 'together',
]

/** Short tips from Tok Wau, the kite grandfather. One is shown each day. */
export const TOK_WAU_TIPS = [
  '"Thank you" needs your tongue out. Try it 3 times!',
  'Tip out, blow, and take off! Put your tongue between your teeth.',
  'For "this" and "that", touch your throat. Can you feel it buzz?',
  'Look in the mirror. Can you see your tongue tip?',
  'Blow soft air, like cooling hot soup.',
  'Slow is fine. Even the best wau starts low.',
]

/** Pronunciation spelling (IPA, British English) shown on the word card. */
export const IPA: Record<string, string> = {
  think: 'θɪŋk', three: 'θriː', thumb: 'θʌm', thank: 'θæŋk', thin: 'θɪn', thick: 'θɪk',
  thirsty: 'ˈθɜːsti', thursday: 'ˈθɜːzdeɪ', thunder: 'ˈθʌndə', throw: 'θrəʊ',
  bathroom: 'ˈbɑːθruːm', birthday: 'ˈbɜːθdeɪ', nothing: 'ˈnʌθɪŋ', toothbrush: 'ˈtuːθbrʌʃ',
  bath: 'bɑːθ', teeth: 'tiːθ', mouth: 'maʊθ', month: 'mʌnθ', path: 'pɑːθ',
  thought: 'θɔːt', both: 'bəʊθ',
  this: 'ðɪs', that: 'ðæt', the: 'ðə', these: 'ðiːz', they: 'ðeɪ', there: 'ðeə',
  mother: 'ˈmʌðə', father: 'ˈfɑːðə', brother: 'ˈbrʌðə', together: 'təˈɡeðə',
  weather: 'ˈweðə', then: 'ðen', though: 'ðəʊ', those: 'ðəʊz',
}

/** Words that can be shown as a number on the word card. */
export const NUMBER_PICTURE: Record<string, string> = { three: '3' }

/** How many words one practice round has (fewer if the level is shorter). */
export const WORDS_PER_ROUND = 8

/** Shortest round: short levels repeat their items to reach this. */
export const MIN_ROUND = 4

export function windFor(level: Level): number {
  return level.windPerCorrect ?? WIND_PER_CORRECT
}

/** Finds a word or sentence in any level (used by Word of the day and the QR cube). */
export function findItem(text: string): { level: Level; item: PracticeItem } | undefined {
  const t = text.toLowerCase()
  for (const level of LEVELS) {
    const item = level.items.find((i) => i.text.toLowerCase() === t)
    if (item) return { level, item }
  }
  return undefined
}

/** How many tries a pupil gets on one word before moving on gently. */
export const TRIES_PER_WORD = 3

/** How much wind (percent) one correct word adds to the wind tank. */
export const WIND_PER_CORRECT = 6

/** Words that can be the Word of the day (it changes each day). */
export const WORD_OF_THE_DAY_POOL = [
  'Thursday', 'three', 'thank', 'thunder', 'birthday', 'mother', 'brother', 'together', 'weather', 'toothbrush',
]

/** Picks the same word all day, and a new one tomorrow. */
export function wordOfTheDay(date = new Date()): string {
  const dayNumber = Math.floor(date.getTime() / 86_400_000)
  return WORD_OF_THE_DAY_POOL[dayNumber % WORD_OF_THE_DAY_POOL.length]
}

export function tipOfTheDay(date = new Date()): string {
  const dayNumber = Math.floor(date.getTime() / 86_400_000)
  return TOK_WAU_TIPS[dayNumber % TOK_WAU_TIPS.length]
}
