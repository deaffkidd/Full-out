import type { BlockId, CraftPiece, PatternId, PieceCraft, StickerId } from '../types.ts'

export const GYM_COLS = 8
export const GYM_ROWS = 3
export const GYM_SIZE = GYM_COLS * GYM_ROWS

export const DYES: { id: string; name: string; color: string; accent: string; cost: number }[] = [
  { id: 'dye-magenta', name: 'Magenta', color: '#D31266', accent: '#FFD6E8', cost: 0 },
  { id: 'dye-gold', name: 'Gold', color: '#FFC24D', accent: '#FFF1C9', cost: 0 },
  { id: 'dye-white', name: 'White', color: '#F7F4EE', accent: '#D31266', cost: 4 },
  { id: 'dye-navy', name: 'Navy', color: '#1E2A78', accent: '#FFC24D', cost: 4 },
  { id: 'dye-teal', name: 'Teal', color: '#0F8F86', accent: '#E7FFFB', cost: 4 },
  { id: 'dye-coral', name: 'Coral', color: '#FF7A59', accent: '#FFE7DF', cost: 4 },
]

export const STICKERS: { id: StickerId; name: string; cost: number }[] = [
  { id: 'star', name: 'Star', cost: 4 },
  { id: 'heart', name: 'Heart', cost: 4 },
  { id: 'spark', name: 'Spark', cost: 4 },
  { id: 'flower', name: 'Flower', cost: 4 },
  { id: 'bolt', name: 'Bolt', cost: 4 },
]

export const PATTERNS: { id: Exclude<PatternId, 'none'>; name: string; cost: number }[] = [
  { id: 'stripes', name: 'Stripes', cost: 6 },
  { id: 'dots', name: 'Dots', cost: 6 },
  { id: 'checks', name: 'Checks', cost: 6 },
]

export const GLITTER = { id: 'glitter', name: 'Glitter', cost: 6 }

export const BLOCKS: { id: BlockId; name: string; color: string; top: string; side: string; cost: number }[] = [
  { id: 'pink', name: 'Pink', color: '#E23B78', top: '#FF9EC4', side: '#A11452', cost: 0 },
  { id: 'gold', name: 'Gold', color: '#F2B53A', top: '#FFE08A', side: '#C48A12', cost: 0 },
  { id: 'teal', name: 'Teal', color: '#1FAE9A', top: '#8FE6D8', side: '#0E7568', cost: 0 },
  { id: 'navy', name: 'Navy', color: '#2A3878', top: '#7E8CC8', side: '#161E44', cost: 6 },
  { id: 'cream', name: 'Cream', color: '#F3E2C4', top: '#FFF8EA', side: '#D2B98A', cost: 6 },
  { id: 'leaf', name: 'Leaf', color: '#3E9A45', top: '#9AD992', side: '#246B2C', cost: 6 },
  { id: 'wood', name: 'Wood', color: '#C4894A', top: '#E8C08A', side: '#8A5A28', cost: 6 },
  { id: 'sky', name: 'Sky', color: '#7EC8E3', top: '#D9F6FF', side: '#3E8EAE', cost: 6 },
]

export const PIECES: { id: CraftPiece; label: string }[] = [
  { id: 'uniform', label: 'Uniform' },
  { id: 'bow', label: 'Bow' },
  { id: 'pom', label: 'Poms' },
  { id: 'sign', label: 'Sign' },
]

export function blankCraft(): PieceCraft {
  return { dye: null, glitter: false, sticker: null, pattern: 'none' }
}

export function starterGym(): (BlockId | null)[] {
  const cells: (BlockId | null)[] = Array.from({ length: GYM_SIZE }, () => null)
  const floor: BlockId[] = ['teal', 'gold', 'pink', 'teal', 'gold', 'pink', 'teal', 'gold']
  floor.forEach((block, index) => {
    cells[16 + index] = block
  })
  cells[9] = 'pink'
  cells[10] = 'gold'
  cells[13] = 'teal'
  return cells
}

export function blockById(id: BlockId) {
  return BLOCKS.find((block) => block.id === id) ?? BLOCKS[0]
}

export function dyeById(id: string) {
  return DYES.find((dye) => dye.id === id)
}

const BLOCK_IDS = new Set(BLOCKS.map((block) => block.id))

export function cleanGym(value: unknown): (BlockId | null)[] {
  if (!Array.isArray(value) || value.length !== GYM_SIZE) return starterGym()
  return value.map((cell) => (typeof cell === 'string' && BLOCK_IDS.has(cell as BlockId) ? (cell as BlockId) : null))
}

export function cleanCraft(value: unknown): Record<CraftPiece, PieceCraft> {
  const base = {
    uniform: blankCraft(),
    bow: blankCraft(),
    pom: blankCraft(),
    sign: blankCraft(),
  }
  if (!value || typeof value !== 'object') return base
  const raw = value as Partial<Record<CraftPiece, Partial<PieceCraft>>>
  for (const piece of Object.keys(base) as CraftPiece[]) {
    const item = raw[piece]
    if (!item) continue
    const sticker = STICKERS.some((entry) => entry.id === item.sticker) ? (item.sticker as StickerId) : null
    const pattern = item.pattern === 'stripes' || item.pattern === 'dots' || item.pattern === 'checks' ? item.pattern : 'none'
    const dye = typeof item.dye === 'string' && DYES.some((entry) => entry.id === item.dye) ? item.dye : null
    base[piece] = { dye, glitter: !!item.glitter, sticker, pattern }
  }
  return base
}
