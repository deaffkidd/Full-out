import { STARTER_OWNED } from '../data/catalog.ts'
import { blankCraft, cleanCraft, cleanGym, starterGym } from '../data/craft.ts'
import type { AppState, AvatarId, BlockId, Equipped, SectionId } from '../types.ts'

const KEY = 'full-out-v1'
const AVATARS: AvatarId[] = ['pony', 'braids', 'puff', 'bun', 'bob', 'short']

export function freshState(): AppState {
  return {
    version: 1,
    profile: null,
    settings: { sound: true, dyslexia: false, timer: false },
    counts: 0,
    stars: 0,
    streak: { count: 0, last: '' },
    session: 0,
    words: {},
    owned: [...STARTER_OWNED],
    equipped: {
      uniform: 'uni-magenta',
      bow: 'bow-gold',
      pom: 'pom-magenta',
      mat: 'mat-blue',
      sign: 'sign-none',
      avatar: 'pony',
    },
    craft: {
      uniform: blankCraft(),
      bow: blankCraft(),
      pom: blankCraft(),
      sign: blankCraft(),
    },
    ownedSupplies: ['dye-magenta', 'dye-gold'],
    gymOn: false,
    gym: starterGym(),
    ownedBlocks: ['pink', 'gold', 'teal'],
    routine: {
      opening: 'high-v',
      chant: null,
      jumps: null,
      dance: null,
      stunt: null,
      ending: 'ending-bow',
    },
    routineName: 'Full Out',
    badges: [],
    breaks: 0,
    customLists: [],
    samples: [],
    log: [],
    stats: {
      ms: 0,
      rounds: 0,
      spellingRounds: 0,
      writingTasks: 0,
      writingClean: 0,
      writingHelped: 0,
      patterns: {},
    },
  }
}

function cleanBlocks(value: unknown): BlockId[] {
  const base: BlockId[] = ['pink', 'gold', 'teal']
  if (!Array.isArray(value)) return base
  const extra = value.filter((id): id is BlockId => typeof id === 'string' && ['navy', 'cream', 'leaf', 'wood', 'sky', 'pink', 'gold', 'teal'].includes(id))
  return [...new Set([...base, ...extra])]
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

export function normalize(raw: unknown): AppState {
  const base = freshState()
  if (!raw || typeof raw !== 'object') return base
  const data = raw as Partial<AppState>
  const equipped: Equipped = { ...base.equipped, ...(data.equipped ?? {}) }
  if (!AVATARS.includes(equipped.avatar)) equipped.avatar = 'pony'
  const routine = { ...base.routine }
  const incoming = data.routine ?? ({} as Partial<Record<SectionId, string | null>>)
  for (const key of Object.keys(routine) as SectionId[]) {
    const value = incoming[key]
    routine[key] = typeof value === 'string' || value === null ? value : routine[key]
  }
  const profile = data.profile?.name
    ? {
        name: String(data.profile.name).trim().slice(0, 16),
        squad: String(data.profile.squad ?? `${data.profile.name}'s Squad`).trim().slice(0, 28),
        created: num(data.profile.created) || Date.now(),
      }
    : null
  return {
    version: 1,
    profile: profile?.name ? profile : null,
    settings: {
      sound: data.settings?.sound !== false,
      dyslexia: !!data.settings?.dyslexia,
      timer: !!data.settings?.timer,
    },
    counts: num(data.counts),
    stars: num(data.stars),
    streak: {
      count: num(data.streak?.count),
      last: typeof data.streak?.last === 'string' ? data.streak.last : '',
    },
    session: num(data.session),
    words: cleanWords(data.words),
    owned: Array.isArray(data.owned)
      ? [...new Set([...base.owned, ...data.owned.filter((id): id is string => typeof id === 'string')])]
      : base.owned,
    equipped,
    craft: cleanCraft(data.craft),
    ownedSupplies: Array.isArray(data.ownedSupplies)
      ? [...new Set(['dye-magenta', 'dye-gold', ...data.ownedSupplies.filter((id): id is string => typeof id === 'string')])]
      : ['dye-magenta', 'dye-gold'],
    gymOn: !!data.gymOn,
    gym: cleanGym(data.gym),
    ownedBlocks: cleanBlocks(data.ownedBlocks),
    routine,
    routineName: typeof data.routineName === 'string' && data.routineName.trim() ? data.routineName.trim().slice(0, 24) : base.routineName,
    badges: Array.isArray(data.badges) ? data.badges.filter((id): id is string => typeof id === 'string') : [],
    breaks: num(data.breaks),
    customLists: Array.isArray(data.customLists) ? data.customLists : [],
    samples: Array.isArray(data.samples) ? data.samples.slice(-10) : [],
    log: Array.isArray(data.log) ? data.log.slice(-180) : [],
    stats: {
      ...base.stats,
      ms: num(data.stats?.ms),
      rounds: num(data.stats?.rounds),
      spellingRounds: num(data.stats?.spellingRounds),
      writingTasks: num(data.stats?.writingTasks),
      writingClean: num(data.stats?.writingClean),
      writingHelped: num(data.stats?.writingHelped),
      patterns: data.stats?.patterns && typeof data.stats.patterns === 'object' ? data.stats.patterns : {},
    },
  }
}

function cleanWords(raw: AppState['words'] | undefined): AppState['words'] {
  if (!raw || typeof raw !== 'object') return {}
  const words: AppState['words'] = {}
  for (const [id, stat] of Object.entries(raw)) {
    if (!stat || typeof stat !== 'object') continue
    words[id] = {
      correct: num(stat.correct),
      wrong: num(stat.wrong),
      streak: num(stat.streak),
      due: num(stat.due),
      mastered: !!stat.mastered,
      last: num(stat.last),
    }
  }
  return words
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return freshState()
    return normalize(JSON.parse(raw))
  } catch {
    return freshState()
  }
}

export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
