import { getItem, STARTER_OWNED } from '../data/catalog.ts'
import { blankCraft, cleanCraft, cleanGym, starterGym } from '../data/craft.ts'
import type { AppState, AvatarId, BlockId, Division, Equipped, MeetResult, SectionId, TeamState } from '../types.ts'

const KEY = 'full-out-v1'
const AVATARS: AvatarId[] = ['pony', 'braids', 'puff', 'bun', 'bob', 'short']

export function freshState(): AppState {
  return {
    version: 2,
    profile: null,
    team: { gym: 'All Star Athletics', division: 'Youth', level: 1 },
    season: { results: [], bid: false, jacket: false, summit: false, pending: null },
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
      standing: 'back-walkover',
      running: 'round-off',
      jumps: 'toe-touch',
      stunts: 'prep',
      pyramid: 'prep-pyramid',
      baskets: 'load-in',
      dance: 'dance-hit',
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
  const incoming = (data.routine ?? {}) as Partial<Record<string, string | null>>
  for (const key of Object.keys(routine) as SectionId[]) {
    const value = incoming[key]
    if (typeof value === 'string' && getItem(value)?.kind === 'skill' && getItem(value)?.section === key) routine[key] = value
  }
  if (typeof incoming.jumps === 'string' && getItem(incoming.jumps)?.section === 'jumps') routine.jumps = incoming.jumps
  if (typeof incoming.dance === 'string' && getItem(incoming.dance)?.section === 'dance') routine.dance = incoming.dance
  const profile = data.profile?.name
    ? {
        name: String(data.profile.name).trim().slice(0, 16),
        squad: String(data.profile.squad ?? `${data.profile.name}'s Squad`).trim().slice(0, 28),
        created: num(data.profile.created) || Date.now(),
      }
    : null
  const counts = num(data.counts)
  const team = cleanTeam(data.team, counts, profile?.squad)
  return {
    version: 2,
    profile: profile?.name ? profile : null,
    team,
    season: cleanSeason(data.season),
    settings: {
      sound: data.settings?.sound !== false,
      dyslexia: !!data.settings?.dyslexia,
      timer: !!data.settings?.timer,
    },
    counts,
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

const DIVISIONS: Division[] = ['Mini', 'Youth', 'Junior', 'Senior', 'Open']

function levelFromCounts(counts: number): number {
  if (counts >= 180) return 5
  if (counts >= 120) return 4
  if (counts >= 70) return 3
  if (counts >= 30) return 2
  return 1
}

function cleanTeam(raw: AppState['team'] | undefined, counts: number, squad?: string): TeamState {
  const division = raw && DIVISIONS.includes(raw.division) ? raw.division : 'Youth'
  const level = raw && Number.isInteger(raw.level) ? Math.min(7, Math.max(1, raw.level)) : levelFromCounts(counts)
  const gym = typeof raw?.gym === 'string' && raw.gym.trim() ? raw.gym.trim().slice(0, 28) : squad?.replace(/'s Squad$/, ' Athletics').slice(0, 28) || 'All Star Athletics'
  return { gym, division, level }
}

function cleanSeason(raw: AppState['season'] | undefined): AppState['season'] {
  const results = Array.isArray(raw?.results)
    ? raw.results.filter((item): item is MeetResult => !!item && typeof item === 'object' && typeof item.eventId === 'string').slice(-8)
    : []
  return {
    results,
    bid: !!raw?.bid || results.filter((result) => result.place === 1).length >= 2 || results.some((result) => result.eventId === 'gold-mark' && result.place <= 2),
    jacket: !!raw?.jacket || !!raw?.bid || results.some((result) => result.eventId === 'gold-mark' && result.place <= 2),
    summit: !!raw?.summit || results.some((result) => result.eventId === 'summit'),
    pending: typeof raw?.pending === 'string' ? raw.pending : null,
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
