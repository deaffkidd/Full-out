export type AvatarId = 'pony' | 'braids' | 'puff' | 'bun' | 'bob' | 'short'

export type SectionId = 'opening' | 'chant' | 'jumps' | 'dance' | 'stunt' | 'ending'

export type PoseId =
  | 'high-v'
  | 't'
  | 'clap'
  | 'punch'
  | 'toe-touch'
  | 'herkie'
  | 'hurdler'
  | 'dance'
  | 'load'
  | 'cradle'
  | 'bow'
  | 'ending'

export type SpellActivity = 'type' | 'unscramble' | 'missing' | 'pick' | 'tiles'

export type WriteMode = 'fix' | 'build' | 'expand' | 'story' | 'three'

export type ItemKind = 'skill' | 'uniform' | 'bow' | 'pom' | 'mat' | 'sign'

export type Item = {
  id: string
  name: string
  kind: ItemKind
  cost: number
  blurb: string
  pose?: PoseId
  section?: SectionId
  color?: string
  accent?: string
  text?: string
  blocks?: boolean
}

export type WordItem = {
  id: string
  word: string
  sentence: string
  pattern: string
  group?: string
  wrong?: string[]
}

export type WordStat = {
  correct: number
  wrong: number
  streak: number
  due: number
  mastered: boolean
  last: number
}

export type Settings = {
  sound: boolean
  dyslexia: boolean
  timer: boolean
}

export type CraftPiece = 'uniform' | 'bow' | 'pom' | 'sign'
export type StickerId = 'star' | 'heart' | 'spark' | 'flower' | 'bolt'
export type PatternId = 'none' | 'stripes' | 'dots' | 'checks'
export type BlockId = 'pink' | 'gold' | 'teal' | 'navy' | 'cream' | 'leaf' | 'wood' | 'sky'

export type PieceCraft = {
  dye: string | null
  glitter: boolean
  sticker: StickerId | null
  pattern: PatternId
}

export type Equipped = {
  uniform: string
  bow: string
  pom: string
  mat: string
  sign: string
  avatar: AvatarId
}

export type CustomList = {
  id: string
  name: string
  words: { word: string; sentence: string }[]
}

export type WritingSample = {
  at: number
  prompt: string
  text: string
}

export type PracticeLog = {
  at: number
  ms: number
  kind: 'spelling' | 'writing'
  correct: number
  total: number
}

export type AppState = {
  version: 1
  profile: { name: string; squad: string; created: number } | null
  settings: Settings
  counts: number
  stars: number
  streak: { count: number; last: string }
  session: number
  words: Record<string, WordStat>
  owned: string[]
  equipped: Equipped
  craft: Record<CraftPiece, PieceCraft>
  ownedSupplies: string[]
  gymOn: boolean
  gym: (BlockId | null)[]
  ownedBlocks: BlockId[]
  routine: Record<SectionId, string | null>
  routineName: string
  badges: string[]
  breaks: number
  customLists: CustomList[]
  samples: WritingSample[]
  log: PracticeLog[]
  stats: {
    ms: number
    rounds: number
    spellingRounds: number
    writingTasks: number
    writingClean: number
    writingHelped: number
    patterns: Record<string, { correct: number; wrong: number }>
  }
}

export type SpellResult = {
  id: string
  pattern: string
  correct: boolean
}

export type Summary = {
  kind: 'spelling' | 'writing'
  heading: string
  detail: string
  earned: number
  finished: boolean
  streakUp: boolean
  newBadges: string[]
}

export type WritingFinish = {
  ms: number
  units: number
  tasks: number
  clean: number
  helped: number
  heading: string
  detail: string
  sample?: { prompt: string; text: string }
}
