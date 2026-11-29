import type { AvatarId, FormationId, Item, PoseId, SectionId } from '../types.ts'

export type Avatar = {
  id: AvatarId
  label: string
  skin: string
  hair: string
  cheek: string
}

export const AVATARS: Avatar[] = [
  { id: 'pony', label: 'Ponytail', skin: '#F6C7A1', hair: '#3A271F', cheek: '#F2A48A' },
  { id: 'braids', label: 'Braids', skin: '#8D552F', hair: '#1B120E', cheek: '#C47A58' },
  { id: 'puff', label: 'Curly puff', skin: '#C68642', hair: '#2A160F', cheek: '#E0A07A' },
  { id: 'bun', label: 'High bun', skin: '#F8D3B8', hair: '#E0A83A', cheek: '#F3B2A0' },
  { id: 'bob', label: 'Bob', skin: '#E7B48A', hair: '#7A2E2A', cheek: '#E8A090' },
  { id: 'short', label: 'Short crop', skin: '#D2996C', hair: '#221C19', cheek: '#E3A888' },
]

export const SECTIONS: { id: SectionId; label: string; hint: string }[] = [
  { id: 'standing', label: 'Standing tumbling', hint: 'From a stand' },
  { id: 'running', label: 'Running tumbling', hint: 'Down the floor' },
  { id: 'jumps', label: 'Jumps', hint: 'Toe touch, pike, hurdler' },
  { id: 'stunts', label: 'Stunts', hint: 'Flyer, bases, back spot' },
  { id: 'pyramid', label: 'Pyramid', hint: 'Groups connected' },
  { id: 'baskets', label: 'Basket tosses', hint: 'The flyer rides up' },
  { id: 'dance', label: 'Dance', hint: 'Hit the music' },
]

export const DIVISIONS = ['Mini', 'Youth', 'Junior', 'Senior', 'Open'] as const

export const LEVELS = [1, 2, 3, 4, 5, 6, 7] as const

export const POSES: Record<PoseId, { la: number; ra: number; ll: number; rl: number; lean: number }> = {
  'high-v': { la: 128, ra: -128, ll: 8, rl: -8, lean: 0 },
  t: { la: 92, ra: -92, ll: 0, rl: 0, lean: 0 },
  clap: { la: 46, ra: -46, ll: 0, rl: 0, lean: 0 },
  punch: { la: 28, ra: -168, ll: 8, rl: -6, lean: -6 },
  'toe-touch': { la: 118, ra: -118, ll: 58, rl: -58, lean: 0 },
  herkie: { la: 120, ra: -108, ll: 62, rl: -18, lean: 0 },
  hurdler: { la: 108, ra: -96, ll: 16, rl: -64, lean: 0 },
  dance: { la: 78, ra: -150, ll: 20, rl: -30, lean: 10 },
  load: { la: 170, ra: -170, ll: 12, rl: -12, lean: 0 },
  cradle: { la: 78, ra: -58, ll: 4, rl: -4, lean: 0 },
  bow: { la: 58, ra: -24, ll: 8, rl: -4, lean: 24 },
  ending: { la: 136, ra: -136, ll: 24, rl: -24, lean: 0 },
  tuck: { la: 36, ra: -36, ll: 72, rl: -72, lean: -12 },
  pike: { la: 108, ra: -108, ll: 78, rl: -78, lean: 14 },
  liberty: { la: 168, ra: -30, ll: 4, rl: -8, lean: 0 },
  extension: { la: 162, ra: -162, ll: 2, rl: -2, lean: 0 },
}

const skill = (
  id: string,
  name: string,
  section: SectionId,
  pose: PoseId,
  cost: number,
  minLevel: number,
  formation: FormationId,
  blurb: string,
): Item => ({ id, name, kind: 'skill', section, pose, cost, minLevel, formation, blurb })

export const ITEMS: Item[] = [
  skill('back-walkover', 'Back walkover', 'standing', 'bow', 0, 1, 'tumble', 'A standing back walkover. A picture, not a lesson.'),
  skill('back-handspring', 'Back handspring', 'standing', 'tuck', 18, 2, 'tumble', 'Standing back handspring. Level 2 tumbling.'),
  skill('standing-tuck', 'Standing tuck', 'standing', 'tuck', 28, 4, 'tumble', 'A tuck from a stand. Level 4.'),
  skill('standing-full', 'Standing full', 'standing', 'tuck', 40, 6, 'tumble', 'A full twisting tuck from a stand. Level 6.'),

  skill('round-off', 'Round-off', 'running', 'high-v', 0, 1, 'tumble', 'Round-off down the floor. Level 1 running tumbling.'),
  skill('running-handspring', 'Running handspring', 'running', 'tuck', 16, 2, 'tumble', 'Round-off back handspring. Level 2.'),
  skill('tuck', 'Tuck', 'running', 'tuck', 22, 3, 'tumble', 'Round-off handspring tuck. Level 3.'),
  skill('layout', 'Layout', 'running', 'extension', 28, 4, 'tumble', 'A layout. Body long, one flip. Level 4.'),
  skill('full', 'Full', 'running', 'tuck', 36, 5, 'tumble', 'A full. One flip and a full twist. Level 5.'),
  skill('double-full', 'Double full', 'running', 'tuck', 44, 6, 'tumble', 'A double full. Level 6 tumbling.'),

  skill('toe-touch', 'Toe touch', 'jumps', 'toe-touch', 0, 1, 'jump', 'The all-star toe touch.'),
  skill('pike', 'Pike', 'jumps', 'pike', 14, 2, 'jump', 'A pike jump. Legs together, out in front.'),
  skill('hurdler', 'Hurdler', 'jumps', 'hurdler', 16, 2, 'jump', 'A hurdler. One leg reaches to the side.'),
  skill('herkie', 'Herkie', 'jumps', 'herkie', 20, 3, 'jump', 'A herkie. One leg forward, one back.'),

  skill('prep', 'Prep', 'stunts', 'high-v', 0, 1, 'stunt', 'Prep level. Flyer, main base, side bases, back spot.'),
  skill('extension', 'Extension', 'stunts', 'extension', 18, 2, 'stunt', 'Both feet at extension. Level 2.'),
  skill('liberty', 'Liberty', 'stunts', 'liberty', 24, 3, 'stunt', 'A liberty. One foot at the knee. Level 3.'),
  skill('heel-stretch', 'Heel stretch', 'stunts', 'liberty', 30, 4, 'stunt', 'Heel stretch. Level 4.'),
  skill('arabesque', 'Arabesque', 'stunts', 'liberty', 30, 4, 'stunt', 'An arabesque scale. Level 4.'),
  skill('full-up', 'Full-up', 'stunts', 'extension', 32, 4, 'stunt', 'A full-up to extension. Level 4.'),
  skill('scorpion', 'Scorpion', 'stunts', 'liberty', 36, 5, 'stunt', 'A scorpion. Level 5.'),
  skill('bow-arrow', 'Bow and arrow', 'stunts', 'liberty', 36, 5, 'stunt', 'A bow and arrow. Level 5.'),
  skill('tic-toc', 'Tic-toc', 'stunts', 'liberty', 40, 5, 'stunt', 'A tic-toc. The free foot switches. Level 5.'),

  skill('prep-pyramid', 'Prep pyramid', 'pyramid', 'high-v', 0, 1, 'pyramid', 'A prep-level pyramid. Groups stay connected.'),
  skill('extended-pyramid', 'Extended pyramid', 'pyramid', 'extension', 24, 3, 'pyramid', 'An extended two-foot pyramid. Level 3.'),
  skill('liberty-pyramid', 'Liberty pyramid', 'pyramid', 'liberty', 32, 4, 'pyramid', 'A braced liberty pyramid. Level 4.'),
  skill('scorpion-pyramid', 'Scorpion pyramid', 'pyramid', 'liberty', 42, 6, 'pyramid', 'A scorpion pyramid. Level 6.'),

  skill('load-in', 'Basket shape', 'baskets', 'cradle', 0, 1, 'basket', 'The group shows a basket shape. Tosses come later, with a coach.'),
  skill('straight-ride', 'Straight ride', 'baskets', 'extension', 16, 2, 'basket', 'A straight-ride basket. Level 2.'),
  skill('toe-touch-basket', 'Toe-touch basket', 'baskets', 'toe-touch', 24, 3, 'basket', 'A toe-touch basket. Level 3.'),
  skill('kick-full', 'Kick full', 'baskets', 'hurdler', 38, 5, 'basket', 'A kick full basket. Level 5.'),

  skill('dance-hit', 'Dance hit', 'dance', 'dance', 0, 1, 'dance', 'A sharp dance section on the music.'),
  skill('jazz-section', 'Jazz section', 'dance', 'dance', 14, 2, 'dance', 'A jazz phrase through the 8-count.'),
  skill('elite-dance', 'Elite dance', 'dance', 'dance', 22, 4, 'dance', 'A harder dance section. Level 4.'),

  { id: 'uni-magenta', name: 'Magenta shell', kind: 'uniform', cost: 0, blurb: 'Classic competition magenta.', color: '#D31266', accent: '#FFD6E8' },
  { id: 'uni-navy', name: 'Navy shell', kind: 'uniform', cost: 14, blurb: 'Navy with a gold center panel.', color: '#1E2A78', accent: '#FFC24D' },
  { id: 'uni-white', name: 'White shell', kind: 'uniform', cost: 14, blurb: 'Clean white with a magenta stripe.', color: '#F7F7FB', accent: '#D31266' },
  { id: 'uni-gold', name: 'Gold shell', kind: 'uniform', cost: 20, blurb: 'Gold uniform for a big meet.', color: '#FFC24D', accent: '#1E2A78' },
  { id: 'uni-teal', name: 'Teal shell', kind: 'uniform', cost: 20, blurb: 'Teal shell with a white panel.', color: '#0F8F86', accent: '#F4FFFD' },
  { id: 'uni-purple', name: 'Purple shell', kind: 'uniform', cost: 22, blurb: 'Deep purple for finals.', color: '#6D28D9', accent: '#FFD6E8' },

  { id: 'bow-gold', name: 'Gold bow', kind: 'bow', cost: 0, blurb: 'A gold bow for the walk-in.', color: '#FFC24D', accent: '#E0A020' },
  { id: 'bow-white', name: 'White bow', kind: 'bow', cost: 10, blurb: 'Crisp white bow.', color: '#FFFFFF', accent: '#F2F2F6' },
  { id: 'bow-magenta', name: 'Magenta bow', kind: 'bow', cost: 10, blurb: 'Matches the magenta shell.', color: '#D31266', accent: '#F48CB6' },
  { id: 'bow-navy', name: 'Navy bow', kind: 'bow', cost: 12, blurb: 'Navy bow with a tight knot.', color: '#1E2A78', accent: '#8EA0E8' },
  { id: 'bow-rainbow', name: 'Rainbow bow', kind: 'bow', cost: 18, blurb: 'A meet-day rainbow bow.', color: 'rainbow', accent: '#FFC24D' },

  { id: 'pom-magenta', name: 'Magenta poms', kind: 'pom', cost: 0, blurb: 'Bright magenta poms.', color: '#D31266', accent: '#F48CB6' },
  { id: 'pom-gold', name: 'Gold poms', kind: 'pom', cost: 10, blurb: 'Gold poms that catch the light.', color: '#FFC24D', accent: '#FFE3A3' },
  { id: 'pom-silver', name: 'Silver poms', kind: 'pom', cost: 12, blurb: 'Silver poms for a sharp look.', color: '#E4E7F2', accent: '#B8BECE' },
  { id: 'pom-white', name: 'White poms', kind: 'pom', cost: 12, blurb: 'Clean white poms.', color: '#FFFFFF', accent: '#F3D2E2' },
  { id: 'pom-mix', name: 'Mix poms', kind: 'pom', cost: 16, blurb: 'One magenta, one gold.', color: '#D31266', accent: '#FFC24D' },

  { id: 'mat-blue', name: 'Blue spring floor', kind: 'mat', cost: 0, blurb: 'The classic blue cheer mat.', color: '#2457D6', accent: '#FFFFFF' },
  { id: 'mat-navy', name: 'Navy floor', kind: 'mat', cost: 14, blurb: 'A deep navy performance floor.', color: '#15224F', accent: '#FFFFFF' },
  { id: 'mat-magenta', name: 'Magenta floor', kind: 'mat', cost: 14, blurb: 'Magenta border energy.', color: '#A30D4E', accent: '#FFD6E8' },
  { id: 'mat-gold', name: 'Gold floor', kind: 'mat', cost: 18, blurb: 'Gold floor for championship day.', color: '#E0A020', accent: '#FFF4D2' },
  { id: 'mat-blocks', name: 'Block panels', kind: 'mat', cost: 20, blurb: 'A floor made of chunky color panels.', color: '#1F6F78', accent: '#FFC24D', blocks: true },

  { id: 'sign-none', name: 'No sign', kind: 'sign', cost: 0, blurb: 'Perform with no floor sign.', color: '#FFFFFF', accent: '#241B3A', text: '' },
  { id: 'sign-go', name: 'GO! sign', kind: 'sign', cost: 8, blurb: 'A loud GO! for the hit.', color: '#FFC24D', accent: '#1E2A78', text: 'GO!' },
  { id: 'sign-hit', name: 'HIT sign', kind: 'sign', cost: 8, blurb: 'Hold HIT on the hit pose.', color: '#FFFFFF', accent: '#D31266', text: 'HIT' },
  { id: 'sign-full', name: 'FULL OUT sign', kind: 'sign', cost: 12, blurb: 'The words for your ending.', color: '#D31266', accent: '#FFFFFF', text: 'FULL OUT' },
  { id: 'sign-squad', name: 'SQUAD sign', kind: 'sign', cost: 12, blurb: 'A sign with your squad on it.', color: '#1E2A78', accent: '#FFC24D', text: 'SQUAD' },
]

export const BADGES: { id: string; name: string; how: string }[] = [
  { id: 'first-count', name: 'First count', how: 'Finish one practice' },
  { id: 'three-filled', name: 'Building it', how: 'Fill 3 parts of the routine' },
  { id: 'full-routine', name: 'Full routine', how: 'Fill all 7 parts of the 2:30' },
  { id: 'bid', name: 'Summit bid', how: 'Earn a bid to The Summit' },
  { id: 'summit-team', name: 'Summit team', how: 'Compete at The Summit' },
  { id: 'perfect', name: 'Clean hit', how: 'Get a perfect spelling round' },
  { id: 'streak-3', name: '3-day streak', how: 'Practice 3 days in a row' },
  { id: 'streak-7', name: '7-day streak', how: 'Practice 7 days in a row' },
  { id: 'words-10', name: '10 mastered', how: 'Master 10 spelling words' },
  { id: 'writer', name: 'Chant writer', how: 'Finish 3 writing tasks' },
  { id: 'breaks-3', name: 'Warm-up star', how: 'Take 3 brain breaks' },
  { id: 'rounds-5', name: 'Five 8-counts', how: 'Finish 5 practices' },
]

export const STARTER_OWNED = [
  'back-walkover',
  'round-off',
  'toe-touch',
  'prep',
  'prep-pyramid',
  'load-in',
  'dance-hit',
  'uni-magenta',
  'bow-gold',
  'pom-magenta',
  'mat-blue',
  'sign-none',
]

export function levelUpCost(level: number): number {
  return 40 * level
}

export function getItem(id: string | null | undefined): Item | undefined {
  if (!id) return undefined
  return ITEMS.find((item) => item.id === id)
}

export function avatarById(id: AvatarId): Avatar {
  return AVATARS.find((avatar) => avatar.id === id) ?? AVATARS[0]
}
