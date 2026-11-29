import { getItem } from '../data/catalog.ts'
import { dyeById } from '../data/craft.ts'
import { formationSpots } from '../data/season.ts'
import type { AvatarId, FormationId, PoseId, SectionId } from '../types.ts'
import { useApp } from '../state.tsx'
import { BlockCube } from './Blocks.tsx'
import { Mascot, type PieceLook } from './Mascot.tsx'

const MATES: AvatarId[] = ['braids', 'puff', 'bun', 'bob', 'short', 'pony']

export function Stage({
  pose = 'high-v',
  formation,
  label,
  sub,
  tick = -1,
  showCounts = false,
  compact = false,
  previewSign = false,
  forceGym = false,
}: {
  pose?: PoseId
  formation?: FormationId
  label?: string
  sub?: string
  tick?: number
  showCounts?: boolean
  compact?: boolean
  previewSign?: boolean
  forceGym?: boolean
}) {
  const { state } = useApp()
  const uniform = getItem(state.equipped.uniform)
  const bow = getItem(state.equipped.bow)
  const pom = getItem(state.equipped.pom)
  const mat = getItem(state.equipped.mat)
  const sign = getItem(state.equipped.sign)
  const stars = Math.min(8, state.stars)
  const uniDye = dyeById(state.craft.uniform.dye ?? '')
  const bowDye = dyeById(state.craft.bow.dye ?? '')
  const pomDye = dyeById(state.craft.pom.dye ?? '')
  const signDye = dyeById(state.craft.sign.dye ?? '')
  const signText = sign?.text || (previewSign ? 'GO!' : '')
  const signCraft = state.craft.sign
  const gym = forceGym || state.gymOn

  return (
    <div
      className={`stage ${compact ? 'is-compact' : ''} ${gym ? 'is-gym' : ''} ${mat?.blocks && !gym ? 'is-blocks' : ''}`}
      style={{ background: gym ? '#8EC4E8' : (mat?.color ?? '#2457D6') }}
    >
      <div className="mat-line" />
      {mat?.blocks && !gym ? <div className="block-grid" aria-hidden="true" /> : null}
      {gym ? (
        <div className="gym-wall" aria-hidden="true">
          {state.gym.map((block, index) => (
            <BlockCube key={index} id={block} size={36} />
          ))}
        </div>
      ) : null}
      <div className="routine-ribbon">{state.routineName}</div>
      {signText ? (
        <div
          className={`foam-sign ${signCraft.pattern} ${signCraft.glitter ? 'has-glitter' : ''}`}
          style={{ backgroundColor: signDye?.color ?? sign?.color ?? '#FFC24D', color: signDye?.accent ?? sign?.accent ?? '#1E2A78' }}
        >
          {signCraft.sticker ? <Mark id={signCraft.sticker} /> : null}
          {signText}
        </div>
      ) : null}
      {formation ? (
        <Squad
          formation={formation}
          pose={pose}
          flyer={state.equipped.avatar}
          size={compact ? 62 : 78}
          uniform={uniDye?.color ?? uniform?.color ?? '#D31266'}
          accent={uniDye?.accent ?? uniform?.accent ?? '#FFD6E8'}
          pom={pomDye?.color ?? pom?.color ?? '#D31266'}
          pomAccent={pomDye?.accent ?? pom?.accent ?? '#F48CB6'}
          bow={bowDye?.color ?? bow?.color ?? '#FFC24D'}
          uniformLook={lookOf(state.craft.uniform)}
          bowLook={lookOf(state.craft.bow)}
          pomLook={lookOf(state.craft.pom)}
        />
      ) : (
        <div className="mascot-wrap mascot-bob">
          <Mascot
            avatar={state.equipped.avatar}
            pose={pose}
            uniform={uniDye?.color ?? uniform?.color ?? '#D31266'}
            accent={uniDye?.accent ?? uniform?.accent ?? '#FFD6E8'}
            pom={pomDye?.color ?? pom?.color ?? '#D31266'}
            pomAccent={pomDye?.accent ?? pom?.accent ?? '#F48CB6'}
            bow={bowDye?.color ?? bow?.color ?? '#FFC24D'}
            uniformLook={lookOf(state.craft.uniform)}
            bowLook={lookOf(state.craft.bow)}
            pomLook={lookOf(state.craft.pom)}
            size={compact ? 168 : 250}
          />
        </div>
      )}
      {label ? (
        <div className="stage-caption">
          <strong>{label}</strong>
          {sub ? <span>{sub}</span> : null}
        </div>
      ) : null}
      {showCounts ? <CountRow active={tick} /> : null}
      {stars > 0 ? (
        <div className="star-row" aria-label={`${state.stars} practices`}>
          {Array.from({ length: stars }, (_, index) => (
            <i key={index} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function Squad({
  formation,
  pose,
  flyer,
  size,
  uniform,
  accent,
  pom,
  pomAccent,
  bow,
  uniformLook,
  bowLook,
  pomLook,
}: {
  formation: FormationId
  pose: PoseId
  flyer: AvatarId
  size: number
  uniform: string
  accent: string
  pom: string
  pomAccent: string
  bow: string
  uniformLook: PieceLook
  bowLook: PieceLook
  pomLook: PieceLook
}) {
  const pool = MATES.filter((id) => id !== flyer)
  let mate = 0
  return (
    <div className={`squad squad-${formation}`}>
      {formationSpots(formation, pose).map((spot, index) => (
        <div key={`${spot.role}-${index}`} className={`athlete lift-${spot.lift}`} aria-label={spot.role}>
          <Mascot
            avatar={spot.flyer ? flyer : (pool[mate++] ?? 'bob')}
            pose={spot.pose}
            uniform={uniform}
            accent={accent}
            pom={pom}
            pomAccent={pomAccent}
            bow={bow}
            uniformLook={uniformLook}
            bowLook={bowLook}
            pomLook={pomLook}
            size={size}
          />
        </div>
      ))}
    </div>
  )
}

function lookOf(piece: { glitter: boolean; sticker: PieceLook['sticker']; pattern: PieceLook['pattern'] }): PieceLook {
  return { glitter: piece.glitter, sticker: piece.sticker, pattern: piece.pattern }
}

function Mark({ id }: { id: NonNullable<PieceLook['sticker']> }) {
  return (
    <svg className="sign-sticker" viewBox="0 0 16 16" aria-hidden="true">
      {id === 'star' ? <polygon points="8,1 10,6 15,6 11,9 12,14 8,11 4,14 5,9 1,6 6,6" fill="#FFC24D" stroke="#241B3A" /> : null}
      {id === 'heart' ? <path d="M8 14 C1 8 1 3 4 3 C6 3 8 5 8 5 C8 5 10 3 12 3 C15 3 15 8 8 14 Z" fill="#D31266" stroke="#241B3A" /> : null}
      {id === 'spark' ? <path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#7EC8E3" stroke="#241B3A" /> : null}
      {id === 'flower' ? (
        <g fill="#FF7A59" stroke="#241B3A">
          <circle cx="8" cy="3" r="2.4" />
          <circle cx="12.5" cy="8" r="2.4" />
          <circle cx="8" cy="13" r="2.4" />
          <circle cx="3.5" cy="8" r="2.4" />
          <circle cx="8" cy="8" r="1.8" fill="#FFC24D" />
        </g>
      ) : null}
      {id === 'bolt' ? <polygon points="9,1 4,8 7,8 6,15 12,7 9,7" fill="#FFC24D" stroke="#241B3A" /> : null}
    </svg>
  )
}

export function CountRow({ active }: { active: number }) {
  return (
    <div className="count-row" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <span key={index} className={index <= active ? 'on' : ''}>
          {index + 1}
        </span>
      ))}
    </div>
  )
}

export function featuredPose(routine: Record<SectionId, string | null>): {
  pose: PoseId
  label: string
  formation?: FormationId
} {
  const order = ['stunts', 'pyramid', 'baskets', 'jumps', 'running', 'standing', 'dance'] as const
  for (const section of order) {
    const item = getItem(routine[section])
    if (item?.pose) return { pose: item.pose, label: item.name, formation: item.formation }
  }
  return { pose: 'high-v', label: 'Prep', formation: 'stunt' }
}
