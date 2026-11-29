import { ITEMS, getItem } from '../data/catalog.ts'
import type { AppState, Item, SectionId, SpellResult, WordItem, WordStat, WritingFinish } from '../types.ts'
import { prevDay, dayKey, shuffle } from './letters.ts'

export function emptyStat(session: number): WordStat {
  return { correct: 0, wrong: 0, streak: 0, due: session, mastered: false, last: 0 }
}

export function grade(prev: WordStat, correct: boolean, session: number): WordStat {
  if (correct) {
    const streak = prev.streak + 1
    const mastered = streak >= 3
    const interval = mastered ? 8 : streak === 2 ? 3 : 1
    return {
      correct: prev.correct + 1,
      wrong: prev.wrong,
      streak,
      mastered,
      due: session + interval,
      last: Date.now(),
    }
  }
  return {
    correct: prev.correct,
    wrong: prev.wrong + 1,
    streak: 0,
    mastered: false,
    due: session,
    last: Date.now(),
  }
}

export function scoreSpelling(correct: number, total: number, finished: boolean): { earned: number; perfect: boolean } {
  const perfect = finished && total >= 6 && correct === total
  return { earned: correct * 4 + (finished ? 8 : 0) + (perfect ? 8 : 0), perfect }
}

export function scoreWriting(units: number): number {
  return 8 + units * 4
}

export function buildQueue(words: WordItem[], stats: Record<string, WordStat>, session: number, count: number): WordItem[] {
  const trouble = shuffle(words.filter((word) => {
    const stat = stats[word.id]
    return !!stat && !stat.mastered && stat.wrong > 0 && stat.due <= session
  }))
  const review = shuffle(words.filter((word) => {
    const stat = stats[word.id]
    return !!stat && !stat.mastered && stat.wrong === 0 && stat.due <= session
  }))
  const fresh = shuffle(words.filter((word) => !stats[word.id]))
  const later = shuffle(words.filter((word) => {
    const stat = stats[word.id]
    return !!stat && !stat.mastered && stat.due > session
  }))
  const mastered = shuffle(words.filter((word) => stats[word.id]?.mastered))
  const queue: WordItem[] = []
  const groups = new Set<string>()
  const push = (word: WordItem, respectGroup: boolean) => {
    if (queue.length >= count) return
    if (queue.some((item) => item.id === word.id)) return
    if (respectGroup && word.group && groups.has(word.group)) return
    if (word.group) groups.add(word.group)
    queue.push(word)
  }
  for (const bucket of [trouble.slice(0, 3), fresh, review, trouble.slice(3), later, mastered]) {
    for (const word of bucket) push(word, true)
  }
  if (queue.length < count) {
    for (const word of shuffle(words)) push(word, false)
  }
  return queue.slice(0, count)
}

export function bumpStreak(state: AppState, now = new Date()): AppState {
  const today = dayKey(now)
  if (state.streak.last === today) return state
  const count = state.streak.last === prevDay(today) ? state.streak.count + 1 : 1
  return { ...state, streak: { count, last: today } }
}

export function grantBadges(state: AppState): AppState {
  const have = new Set(state.badges)
  const before = have.size
  const filled = Object.values(state.routine).filter(Boolean).length
  const mastered = Object.values(state.words).filter((word) => word.mastered).length
  if (state.stats.rounds >= 1) have.add('first-count')
  if (filled >= 3) have.add('three-filled')
  if (filled >= 7) have.add('full-routine')
  if (state.season.bid) have.add('bid')
  if (state.season.summit) have.add('summit-team')
  if (state.streak.count >= 3) have.add('streak-3')
  if (state.streak.count >= 7) have.add('streak-7')
  if (mastered >= 10) have.add('words-10')
  if (state.stats.writingTasks >= 3) have.add('writer')
  if (state.breaks >= 3) have.add('breaks-3')
  if (state.stats.rounds >= 5) have.add('rounds-5')
  if (have.size === before) return state
  return { ...state, badges: [...have] }
}

export function applySpelling(state: AppState, results: SpellResult[], ms: number, finished: boolean): AppState {
  if (results.length === 0) {
    if (ms <= 0) return state
    return { ...state, stats: { ...state.stats, ms: state.stats.ms + ms } }
  }
  const words = { ...state.words }
  const patterns = { ...state.stats.patterns }
  for (const result of results) {
    words[result.id] = grade(words[result.id] ?? emptyStat(state.session), result.correct, state.session)
    const prev = patterns[result.pattern] ?? { correct: 0, wrong: 0 }
    patterns[result.pattern] = {
      correct: prev.correct + (result.correct ? 1 : 0),
      wrong: prev.wrong + (result.correct ? 0 : 1),
    }
  }
  const correct = results.filter((result) => result.correct).length
  const scored = scoreSpelling(correct, results.length, finished)
  let badges = state.badges
  if (scored.perfect && !badges.includes('perfect')) badges = [...badges, 'perfect']
  let next: AppState = {
    ...state,
    words,
    badges,
    session: state.session + 1,
    counts: state.counts + scored.earned,
    stars: state.stars + (finished ? 1 : 0),
    stats: {
      ...state.stats,
      ms: state.stats.ms + ms,
      rounds: state.stats.rounds + (finished ? 1 : 0),
      spellingRounds: state.stats.spellingRounds + (finished ? 1 : 0),
      patterns,
    },
    log: [...state.log, { at: Date.now(), ms, kind: 'spelling' as const, correct, total: results.length }].slice(-180),
  }
  next = bumpStreak(next)
  return grantBadges(next)
}

export function applyWriting(state: AppState, info: WritingFinish): AppState {
  const earned = scoreWriting(info.units)
  const samples = info.sample
    ? [...state.samples, { at: Date.now(), prompt: info.sample.prompt, text: info.sample.text.slice(0, 800) }].slice(-10)
    : state.samples
  let next: AppState = {
    ...state,
    counts: state.counts + earned,
    stars: state.stars + 1,
    samples,
    stats: {
      ...state.stats,
      ms: state.stats.ms + info.ms,
      rounds: state.stats.rounds + 1,
      writingTasks: state.stats.writingTasks + info.tasks,
      writingClean: state.stats.writingClean + info.clean,
      writingHelped: state.stats.writingHelped + info.helped,
    },
    log: [...state.log, { at: Date.now(), ms: info.ms, kind: 'writing' as const, correct: info.clean, total: info.tasks }].slice(-180),
  }
  next = bumpStreak(next)
  return grantBadges(next)
}

export function equipItem(state: AppState, id: string): AppState {
  const item = getItem(id)
  if (!item || item.kind === 'skill' || !state.owned.includes(id)) return state
  const key = item.kind
  return { ...state, equipped: { ...state.equipped, [key]: id } }
}

export function levelUp(state: AppState): AppState {
  if (state.team.level >= 7) return state
  const cost = 40 * state.team.level
  if (state.counts < cost) return state
  return grantBadges({ ...state, counts: state.counts - cost, team: { ...state.team, level: state.team.level + 1 } })
}

export function buyItem(state: AppState, id: string): AppState {
  const item = getItem(id)
  if (!item || state.owned.includes(id) || state.counts < item.cost) return state
  if (item.kind === 'skill' && (item.minLevel ?? 1) > state.team.level) return state
  let next: AppState = { ...state, counts: state.counts - item.cost, owned: [...state.owned, id] }
  if (item.kind === 'skill' && item.section && !next.routine[item.section]) {
    next = { ...next, routine: { ...next.routine, [item.section]: id } }
  }
  if (item.kind !== 'skill') next = equipItem(next, id)
  return grantBadges(next)
}

export function placeSkill(state: AppState, section: SectionId, skillId: string): AppState {
  const item = getItem(skillId)
  if (!item || item.kind !== 'skill' || !state.owned.includes(skillId)) return state
  return grantBadges({ ...state, routine: { ...state.routine, [section]: skillId } })
}

export function nextReward(state: AppState): Item | null {
  return cheapest(state, (item) => item.kind === 'skill') ?? cheapest(state, (item) => item.kind !== 'skill' && item.cost > 0)
}

function cheapest(state: AppState, test: (item: Item) => boolean): Item | null {
  const locked = ITEMS.filter((item) => test(item) && !state.owned.includes(item.id) && (item.kind !== 'skill' || (item.minLevel ?? 1) <= state.team.level))
  locked.sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name))
  return locked[0] ?? null
}
