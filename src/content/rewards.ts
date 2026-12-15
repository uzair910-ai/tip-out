// =====================================================================
// Tip Out! rewards file: kite skins, shop items, badges and star rules.
// Teachers can change prices and names here.
// =====================================================================

export interface KiteSkin {
  id: string
  name: string
  /** Coins to buy it. Finishing its stop also gives it for free. */
  price: number
  body: string
  cross: string
  centre: string
  /** Wau Bulan has a crescent-moon tail */
  crescent?: boolean
}

export const KITE_SKINS: KiteSkin[] = [
  { id: 'merah', name: 'Wau Merah', price: 0, body: '#D7263D', cross: '#FFFFFF', centre: '#F6A13A' },
  { id: 'kucing', name: 'Wau Kucing', price: 200, body: '#3DBE8B', cross: '#FFFFFF', centre: '#0F4C5C' },
  { id: 'merak', name: 'Wau Merak', price: 200, body: '#2F6FD6', cross: '#7FE0C4', centre: '#F6A13A' },
  { id: 'bulan', name: 'Wau Bulan', price: 200, body: '#0F4C5C', cross: '#F6A13A', centre: '#D7263D', crescent: true },
  { id: 'jala-budi', name: 'Wau Jala Budi', price: 250, body: '#7B3FB5', cross: '#FFD23F', centre: '#FFFFFF' },
  { id: 'emas', name: 'Wau Emas (gold)', price: 400, body: '#E8A317', cross: '#FFF3C4', centre: '#D7263D', crescent: true },
]

/** The kite skin each stop gives when the pupil finishes it (same order as STOPS). */
export const STOP_UNLOCKS = ['kucing', 'merak', 'bulan', 'jala-budi', 'emas']

/** Things to buy in the Avatar studio. */
export const SHOP_ITEMS = [
  { id: 'cape-batik', name: 'Batik cape', price: 150 },
  { id: 'buddy-turtle', name: 'Turtle buddy', price: 80 },
  { id: 'buddy-tapir', name: 'Tapir buddy', price: 80 },
] as const

export const COINS_CORRECT = 10
export const COINS_TRYING = 2
export const WORD_OF_DAY_BONUS = 20
export const WORD_OF_DAY_TIMES = 3

/** Stars for a stop, from the share of words said right in the round that filled the tank. */
export function starsFor(correct: number, total: number): 1 | 2 | 3 {
  const accuracy = total === 0 ? 0 : correct / total
  if (accuracy >= 0.9) return 3
  if (accuracy >= 0.7) return 2
  return 1
}

export type BadgeIcon = 'sparkles' | 'flame' | 'zap' | 'star' | 'calendar' | 'users' | 'trophy' | 'flag' | 'sun' | 'gift'

export interface Badge {
  id: string
  name: string
  /** How to earn it, shown on locked badges */
  how: string
  icon: BadgeIcon
}

export const BADGES: Badge[] = [
  { id: 'first-flight', name: 'First flight', how: 'Say your first word right', icon: 'sparkles' },
  { id: 'combo-5', name: 'Combo 5', how: 'Get 5 right in a row', icon: 'zap' },
  { id: 'combo-10', name: 'Combo 10', how: 'Get 10 right in a row', icon: 'flame' },
  { id: 'stop-1', name: 'Tongue tip', how: 'Finish Kampung', icon: 'flag' },
  { id: 'stop-2', name: 'Buzzy bee', how: 'Finish Sawah', icon: 'flag' },
  { id: 'stop-3', name: 'Twin tamer', how: 'Finish Pantai', icon: 'flag' },
  { id: 'stop-4', name: 'Sentence sprinter', how: 'Finish Bukit', icon: 'flag' },
  { id: 'stop-5', name: 'Boss pilot', how: 'Finish Menara', icon: 'trophy' },
  { id: 'three-stars', name: 'Star collector', how: 'Get 3 stars at a stop', icon: 'star' },
  { id: 'streak-3', name: '3-day streak', how: 'Practise 3 days in a row', icon: 'calendar' },
  { id: 'streak-7', name: '7-day streak', how: 'Practise 7 days in a row', icon: 'sun' },
  { id: 'word-of-day', name: 'Word of the day', how: 'Say the word of the day 3 times', icon: 'gift' },
  { id: 'team-player', name: 'Team player', how: 'Have a friend judge 5 words', icon: 'users' },
  { id: 'hundred', name: '100 words', how: 'Say 100 words right', icon: 'trophy' },
]
