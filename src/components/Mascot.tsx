import { useId } from 'react'
import { POSES, avatarById } from '../data/catalog.ts'
import type { AvatarId, PatternId, PoseId, StickerId } from '../types.ts'

export type PieceLook = {
  glitter: boolean
  sticker: StickerId | null
  pattern: PatternId
}

type Props = {
  avatar: AvatarId
  pose?: PoseId
  uniform: string
  accent: string
  pom: string
  pomAccent: string
  bow: string
  size?: number
  uniformLook?: PieceLook
  bowLook?: PieceLook
  pomLook?: PieceLook
}

const PLAIN: PieceLook = { glitter: false, sticker: null, pattern: 'none' }

export function Mascot({
  avatar,
  pose = 'high-v',
  uniform,
  accent,
  pom,
  pomAccent,
  bow,
  size = 230,
  uniformLook = PLAIN,
  bowLook = PLAIN,
  pomLook = PLAIN,
}: Props) {
  const look = avatarById(avatar)
  const angles = POSES[pose]
  const gid = useId().replace(/:/g, '')
  const bowFill = bow === 'rainbow' ? `url(#${gid})` : bow

  return (
    <svg className="mascot" width={size} height={size * 1.2} viewBox="0 0 240 300" role="img" aria-label="Cheerleader">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D31266" />
          <stop offset="0.5" stopColor="#FFC24D" />
          <stop offset="1" stopColor="#2457D6" />
        </linearGradient>
      </defs>
      <g transform={`translate(120 156)`}>
        <ellipse cx="0" cy="108" rx="54" ry="10" fill="#241B3A" opacity="0.18" />
        <Leg pivot={-18} angle={angles.ll} skin={look.skin} uniform={uniform} side="left" />
        <Leg pivot={18} angle={angles.rl} skin={look.skin} uniform={uniform} side="right" />
        <g transform={`rotate(${angles.lean} 0 34)`}>
          <path d="M-38 28 H38 L52 66 H-52 Z" fill={uniform} stroke="#241B3A" strokeWidth="3" strokeLinejoin="round" />
          <path d="M-12 30 H12 L16 64 H-16 Z" fill={accent} />
          <Pattern kind={uniformLook.pattern} />
          {uniformLook.glitter ? <Glitter /> : null}
          {uniformLook.sticker ? <StickerMark id={uniformLook.sticker} x={18} y={40} /> : null}
          <Arm pivot={-30} angle={angles.la} skin={look.skin} pom={pom} pomAccent={pomAccent} look={pomLook} />
          <Arm pivot={30} angle={angles.ra} skin={look.skin} pom={pom} pomAccent={pomAccent} look={pomLook} />
          <rect x="-32" y="-18" width="64" height="50" rx="18" fill={uniform} />
          <rect x="-11" y="-18" width="22" height="50" fill={accent} />
          <Pattern kind={uniformLook.pattern} shirt />
          <rect x="-32" y="-18" width="64" height="50" rx="18" fill="none" stroke="#241B3A" strokeWidth="3" />
          <Hair avatar={avatar} hair={look.hair} bow={bowFill} look={bowLook} />
          <circle cx="0" cy="-58" r="30" fill={look.skin} stroke="#241B3A" strokeWidth="3" />
          <path d="M-26 -70 Q0 -84 26 -70 Q16 -60 0 -62 Q-16 -60 -26 -70" fill={look.hair} />
          <circle cx="-11" cy="-60" r="3.3" fill="#241B3A" />
          <circle cx="11" cy="-60" r="3.3" fill="#241B3A" />
          <circle cx="-10" cy="-61.2" r="1.1" fill="#fff" />
          <circle cx="12" cy="-61.2" r="1.1" fill="#fff" />
          <path d="M-8 -46 Q0 -38 10 -46" fill="none" stroke="#241B3A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-20" cy="-50" r="5" fill={look.cheek} opacity="0.85" />
          <circle cx="20" cy="-50" r="5" fill={look.cheek} opacity="0.85" />
        </g>
      </g>
    </svg>
  )
}

function Hair({ avatar, hair, bow, look }: { avatar: AvatarId; hair: string; bow: string; look: PieceLook }) {
  if (avatar === 'braids') {
    return (
      <g>
        <circle cx="0" cy="-70" r="32" fill={hair} />
        <Braid cx={-32} />
        <Braid cx={32} />
        <g transform="translate(0 -96)">
          <Bow color={bow} look={look} />
        </g>
      </g>
    )
  }
  if (avatar === 'puff') {
    return (
      <g>
        <circle cx="0" cy="-78" r="46" fill={hair} />
        <circle cx="-24" cy="-96" r="16" fill={hair} />
        <circle cx="24" cy="-98" r="18" fill={hair} />
        <g transform="translate(0 -112)">
          <Bow color={bow} look={look} />
        </g>
      </g>
    )
  }
  if (avatar === 'bun') {
    return (
      <g>
        <circle cx="0" cy="-66" r="32" fill={hair} />
        <circle cx="0" cy="-102" r="18" fill={hair} stroke="#241B3A" strokeWidth="3" />
        <g transform="translate(0 -102)">
          <Bow color={bow} look={look} />
        </g>
      </g>
    )
  }
  if (avatar === 'bob') {
    return (
      <g>
        <path d="M-40 -58 Q-44 -96 0 -100 Q44 -96 40 -58 Q36 -20 0 -18 Q-36 -20 -40 -58" fill={hair} />
        <g transform="translate(34 -78)">
          <Bow color={bow} look={look} />
        </g>
      </g>
    )
  }
  if (avatar === 'short') {
    return (
      <g>
        <path d="M-32 -62 Q-34 -98 0 -102 Q34 -98 32 -62 Q20 -78 0 -80 Q-20 -78 -32 -62" fill={hair} />
        <g transform="translate(28 -84)">
          <Bow color={bow} look={look} scale={0.8} />
        </g>
      </g>
    )
  }
  return (
    <g>
      <circle cx="0" cy="-72" r="34" fill={hair} />
      <ellipse cx="36" cy="-84" rx="14" ry="24" fill={hair} />
      <g transform="translate(50 -88)">
        <Bow color={bow} look={look} />
      </g>
    </g>
  )
}

function Braid({ cx }: { cx: number }) {
  return (
    <g>
      <circle cx={cx} cy="-40" r="8" fill="#1B120E" />
      <circle cx={cx} cy="-24" r="8" fill="#1B120E" />
      <circle cx={cx} cy="-8" r="8" fill="#1B120E" />
    </g>
  )
}

function Bow({ color, scale = 1, look }: { color: string; scale?: number; look: PieceLook }) {
  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx="-12" cy="0" rx="12" ry="8" fill={color} stroke="#241B3A" strokeWidth="2" />
      <ellipse cx="12" cy="0" rx="12" ry="8" fill={color} stroke="#241B3A" strokeWidth="2" />
      {look.pattern === 'stripes' ? <path d="M-20 -3 H-4 M4 -3 H20" stroke="#fff" strokeWidth="2" /> : null}
      {look.pattern === 'dots' ? (
        <g fill="#fff">
          <circle cx="-12" cy="0" r="1.6" />
          <circle cx="12" cy="0" r="1.6" />
        </g>
      ) : null}
      {look.glitter ? <circle cx="8" cy="-6" r="2" fill="#fff" /> : null}
      {look.sticker ? <StickerMark id={look.sticker} x={-4} y={-6} scale={0.55} /> : null}
      <circle cx="0" cy="0" r="4.5" fill="#241B3A" />
    </g>
  )
}

function Arm({
  pivot,
  angle,
  skin,
  pom,
  pomAccent,
  look,
}: {
  pivot: number
  angle: number
  skin: string
  pom: string
  pomAccent: string
  look: PieceLook
}) {
  const x = pivot - 8
  return (
    <g transform={`rotate(${angle} ${pivot} 0)`}>
      <rect x={x} y="0" width="16" height="54" rx="8" fill={skin} stroke="#241B3A" strokeWidth="3" />
      <g transform={`translate(${pivot} 62)`}>
        <Pom color={pom} accent={pomAccent} look={look} />
      </g>
    </g>
  )
}

function Leg({
  pivot,
  angle,
  skin,
  uniform,
  side,
}: {
  pivot: number
  angle: number
  skin: string
  uniform: string
  side: 'left' | 'right'
}) {
  const x = side === 'left' ? pivot - 8 : pivot - 8
  const shoe = side === 'left' ? pivot - 14 : pivot - 10
  return (
    <g transform={`rotate(${angle} ${pivot} 42)`}>
      <rect x={x} y="42" width="16" height="52" rx="8" fill={skin} stroke="#241B3A" strokeWidth="3" />
      <rect x={shoe} y="86" width="26" height="14" rx="6" fill="#F7F8FC" stroke="#241B3A" strokeWidth="3" />
      <path d={`M${shoe + 3} 93 H${shoe + 22}`} stroke={uniform} strokeWidth="3" />
    </g>
  )
}

function Pom({ color, accent, look }: { color: string; accent: string; look: PieceLook }) {
  const spots: [number, number, string][] = [
    [0, 0, color],
    [13, 2, accent],
    [-13, 2, accent],
    [7, 12, color],
    [-7, 12, accent],
    [6, -11, accent],
    [-6, -11, color],
  ]
  return (
    <g>
      {spots.map(([x, y, fill], index) => (
        <circle key={index} cx={x} cy={y} r="11" fill={fill} stroke="#241B3A" strokeWidth="2" />
      ))}
      {look.pattern === 'dots' ? <circle cx="0" cy="0" r="3" fill="#fff" /> : null}
      {look.glitter ? <circle cx="4" cy="-8" r="2.2" fill="#fff" /> : null}
      {look.sticker ? <StickerMark id={look.sticker} x={-5} y={-6} scale={0.45} /> : null}
    </g>
  )
}

function Pattern({ kind, shirt = false }: { kind: PatternId; shirt?: boolean }) {
  if (kind === 'none') return null
  if (kind === 'stripes') {
    return shirt ? (
      <g fill="rgba(255,255,255,0.45)">
        <rect x="-24" y="-18" width="5" height="50" />
        <rect x="10" y="-18" width="5" height="50" />
      </g>
    ) : (
      <g fill="rgba(255,255,255,0.4)">
        <rect x="-24" y="32" width="6" height="30" />
        <rect x="8" y="32" width="6" height="30" />
      </g>
    )
  }
  if (kind === 'dots') {
    const spots = shirt
      ? [[-16, -4], [0, 8], [14, -2]]
      : [[-16, 44], [0, 52], [16, 42], [-6, 60]]
    return (
      <g fill="rgba(255,255,255,0.8)">
        {spots.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" />
        ))}
      </g>
    )
  }
  return (
    <g fill="rgba(255,255,255,0.35)">
      <rect x={shirt ? -18 : -16} y={shirt ? -8 : 40} width="8" height="8" />
      <rect x={shirt ? 6 : 8} y={shirt ? 6 : 52} width="8" height="8" />
    </g>
  )
}

function Glitter() {
  const spots = [
    [-18, -8],
    [16, 2],
    [-6, 18],
    [20, 36],
    [-20, 48],
  ]
  return (
    <g fill="#fff">
      {spots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" />
      ))}
    </g>
  )
}

function StickerMark({ id, x, y, scale = 1 }: { id: StickerId; x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {id === 'star' ? <polygon points="8,0 10,6 16,6 11,10 13,16 8,12 3,16 5,10 0,6 6,6" fill="#FFC24D" stroke="#241B3A" strokeWidth="1" /> : null}
      {id === 'heart' ? <path d="M8 14 C0 8 0 2 4 2 C6 2 8 4 8 4 C8 4 10 2 12 2 C16 2 16 8 8 14 Z" fill="#D31266" stroke="#241B3A" strokeWidth="1" /> : null}
      {id === 'spark' ? <path d="M8 0 L10 6 L16 8 L10 10 L8 16 L6 10 L0 8 L6 6 Z" fill="#7EC8E3" stroke="#241B3A" strokeWidth="1" /> : null}
      {id === 'flower' ? (
        <g fill="#FF7A59" stroke="#241B3A" strokeWidth="1">
          <circle cx="8" cy="3" r="3" />
          <circle cx="13" cy="8" r="3" />
          <circle cx="8" cy="13" r="3" />
          <circle cx="3" cy="8" r="3" />
          <circle cx="8" cy="8" r="2.2" fill="#FFC24D" />
        </g>
      ) : null}
      {id === 'bolt' ? <polygon points="9,0 4,9 8,9 6,16 13,7 9,7" fill="#FFC24D" stroke="#241B3A" strokeWidth="1" /> : null}
    </g>
  )
}
