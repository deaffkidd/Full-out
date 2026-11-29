import type { SpellActivity, WordItem } from '../types.ts'

export function shuffle<T>(list: readonly T[]): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j] as T
    arr[j] = tmp as T
  }
  return arr
}

export function sameWord(input: string, word: string): boolean {
  const clean = (value: string) => value.trim().toLowerCase().replace(/[’‘]/g, "'")
  return clean(input) === clean(word)
}

export function sameSentence(parts: string[], target: string): boolean {
  const norm = (value: string) =>
    value
      .replace(/\s+/g, ' ')
      .replace(/\s+([.!?])/g, '$1')
      .trim()
      .toLowerCase()
  return norm(parts.join(' ')) === norm(target)
}

export function cloze(sentence: string, word: string): string {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(`\\b${escaped}\\b`, 'i')
  return sentence.replace(pattern, '_____')
}

export function dayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function prevDay(key: string): string {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(year ?? 2000, (month ?? 1) - 1, day ?? 1)
  date.setDate(date.getDate() - 1)
  return dayKey(date)
}

export function formatDuration(ms: number): string {
  if (ms <= 0) return '0 min'
  const minutes = Math.round(ms / 60000)
  if (minutes < 1) return '< 1 min'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours}h ${rest}m` : `${hours}h`
}

export function misspellings(word: string): string[] {
  const out: string[] = []
  const add = (value: string) => {
    const next = value.toLowerCase()
    if (next && next !== word.toLowerCase() && !out.includes(next) && /^[a-z']+$/.test(next)) out.push(next)
  }
  const lower = word.toLowerCase()
  const rules: [string, string][] = [
    ['ee', 'ea'],
    ['ea', 'ee'],
    ['ai', 'ay'],
    ['ay', 'ai'],
    ['oa', 'ow'],
    ['ow', 'oa'],
    ['ou', 'ow'],
    ['ph', 'f'],
    ['ck', 'k'],
    ['tion', 'shun'],
    ['sion', 'tion'],
    ['wh', 'w'],
  ]
  for (const [from, to] of rules) {
    if (lower.includes(from)) add(lower.replace(from, to))
  }
  add(lower.replace(/([^aeiou])\1/, '$1'))
  add(lower.replace(/([^aeiou])([aeiou])([^aeiou])$/, '$1$2$3$3'))
  if (lower.endsWith('e')) add(lower.slice(0, -1))
  else add(`${lower}e`)
  if (lower.length > 3) add(`${lower.slice(0, -2)}${lower.at(-1) ?? ''}${lower.at(-2) ?? ''}`)
  return out
}

export function choicesFor(word: WordItem): string[] {
  const picks = [word.word]
  const wrongs = word.wrong ?? misspellings(word.word)
  for (const wrong of wrongs) {
    if (picks.length >= 3) break
    if (!picks.includes(wrong)) picks.push(wrong)
  }
  let guard = 0
  const extras = misspellings(word.word)
  while (picks.length < 3 && guard < extras.length) {
    const extra = extras[guard] ?? `${word.word}e`
    guard += 1
    if (!picks.includes(extra)) picks.push(extra)
  }
  while (picks.length < 3) picks.push(`${word.word}${picks.length}`)
  return shuffle(picks)
}

const CYCLE: SpellActivity[] = ['pick', 'tiles', 'missing', 'unscramble', 'type', 'pick']

export function activityFor(word: WordItem, index: number): SpellActivity {
  if (word.group || word.pattern === 'homophones') return index % 2 === 0 ? 'pick' : 'type'
  return CYCLE[index % CYCLE.length] ?? 'pick'
}

export function blankIndexes(word: string): number[] {
  const vowels: number[] = []
  for (let i = 1; i < word.length; i += 1) {
    if ('aeiou'.includes(word[i] ?? '')) vowels.push(i)
  }
  const max = word.length >= 8 ? 3 : 2
  const picked = vowels.slice(0, max)
  if (picked.length < 2 && word.length > 3) {
    const last = word.length - 1
    if (!picked.includes(last)) picked.push(last)
  }
  if (picked.length === 0) picked.push(Math.max(0, word.length - 1))
  return picked.sort((a, b) => a - b)
}

export function extraLetters(source: string, count: number): string[] {
  const have = new Set(source.toLowerCase())
  const pool = 'bcdfghjklmnpqrstvwxyz'.split('').filter((letter) => !have.has(letter))
  return shuffle(pool).slice(0, count)
}

export function parseWordList(raw: string): { words: { word: string; sentence: string }[]; skipped: number } {
  const words: { word: string; sentence: string }[] = []
  const seen = new Set<string>()
  let skipped = 0
  for (const line of raw.split(/\n+/)) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const [first, ...rest] = trimmed.split('|')
    const word = (first ?? '').trim().replace(/[’‘]/g, "'")
    if (!/^[a-zA-Z][a-zA-Z']{1,22}$/.test(word)) {
      skipped += 1
      continue
    }
    const key = word.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    const sentence = rest.join('|').trim() || `Our squad can use the word ${key}.`
    words.push({ word: key, sentence })
  }
  return { words, skipped }
}

export type WeekDay = { key: string; label: string; minutes: number; ms: number }

export function weekActivity(log: { at: number; ms: number }[], now = new Date()): WeekDay[] {
  const days: WeekDay[] = []
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    const key = dayKey(date)
    const ms = log.filter((entry) => dayKey(new Date(entry.at)) === key).reduce((sum, entry) => sum + entry.ms, 0)
    days.push({
      key,
      label: date.toLocaleDateString('en-US', { weekday: 'narrow' }),
      minutes: Math.round(ms / 60000),
      ms,
    })
  }
  return days
}
