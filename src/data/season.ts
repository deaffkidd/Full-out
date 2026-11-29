import { getItem } from './catalog.ts'
import type { AppState, Division, FormationId, Item, MeetResult, PoseId, SectionId } from '../types.ts'

export const EVENTS: { id: string; name: string; kind: string }[] = [
  { id: 'spark', name: 'Spark Regional', kind: 'Regional' },
  { id: 'liberty', name: 'Liberty Classic', kind: 'Regional' },
  { id: 'coast', name: 'Coastline Showdown', kind: 'Regional' },
  { id: 'gold-mark', name: 'Gold Mark Nationals', kind: 'Bid event' },
  { id: 'summit', name: 'The Summit', kind: 'Championship' },
]

export const DIVISIONS: Division[] = ['Mini', 'Youth', 'Junior', 'Senior', 'Open']

export function eventById(id: string) {
  return EVENTS.find((event) => event.id === id)
}

export function nextEvent(state: AppState) {
  return EVENTS.find((event) => !state.season.results.some((result) => result.eventId === event.id)) ?? null
}

export function placeLabel(place: MeetResult['place']): string {
  if (place === 1) return '1st'
  if (place === 2) return '2nd'
  if (place === 3) return '3rd'
  return 'Finalist'
}

function skillValue(skill: Item | undefined, cap: number): number {
  if (!skill) return Math.round(cap * 0.4)
  const level = skill.minLevel ?? 1
  return Math.round(cap * (0.62 + 0.38 * (level / 7)))
}

export function scoreMeet(state: AppState, eventId: string, accuracy: number, finished: boolean): MeetResult {
  const skill = (section: SectionId) => getItem(state.routine[section])
  const building = skillValue(skill('stunts'), 16) + skillValue(skill('pyramid'), 14) + skillValue(skill('baskets'), 10)
  const tumbling = skillValue(skill('standing'), 14) + skillValue(skill('running'), 16)
  const filled = (['standing', 'running', 'jumps', 'stunts', 'pyramid', 'baskets', 'dance'] as const).filter((id) => state.routine[id]).length
  const overall = skillValue(skill('jumps'), 7) + skillValue(skill('dance'), 7) + Math.round((filled / 7) * 6)
  const execution = finished ? Math.round((6 + Math.min(1, Math.max(0, accuracy)) * 4) * 10) / 10 : 6
  const clean = finished && accuracy >= 0.999
  const deduction = clean ? 0 : 0.25
  const raw = building + tumbling + overall + execution - deduction
  const score = Math.round(raw * 10) / 10
  const place: MeetResult['place'] = score >= 90 ? 1 : score >= 80 ? 2 : score >= 70 ? 3 : 4
  const event = eventById(eventId)
  return {
    eventId,
    score,
    place,
    building,
    tumbling,
    overall,
    execution,
    deduction,
    deductionLabel: clean ? 'No falls' : 'Bobble, saved',
    banner: `${event?.name ?? 'Meet'} · ${placeLabel(place)}`,
    at: Date.now(),
  }
}

export function applyMeet(state: AppState, result: MeetResult): AppState {
  const results = [...state.season.results.filter((item) => item.eventId !== result.eventId), result]
  const priorGolds = state.season.results.filter((item) => item.place === 1 && item.eventId !== result.eventId).length
  const bid = state.season.bid || (result.eventId === 'gold-mark' && result.place <= 2) || priorGolds + (result.place === 1 ? 1 : 0) >= 2
  return {
    ...state,
    season: {
      results,
      bid,
      jacket: state.season.jacket || bid,
      summit: state.season.summit || result.eventId === 'summit',
      pending: null,
    },
  }
}

export type Spot = {
  role: string
  pose: PoseId
  lift: 0 | 1 | 2 | 3
  flyer: boolean
}

export function formationSpots(formation: FormationId, pose: PoseId): Spot[] {
  if (formation === 'stunt') {
    return [
      { role: 'Flyer', pose, lift: 2, flyer: true },
      { role: 'Side base', pose: 'load', lift: 0, flyer: false },
      { role: 'Main base', pose: 'extension', lift: 0, flyer: false },
      { role: 'Side base', pose: 'load', lift: 0, flyer: false },
      { role: 'Back spot', pose: 'high-v', lift: 0, flyer: false },
    ]
  }
  if (formation === 'pyramid') {
    return [
      { role: 'Flyer', pose, lift: 2, flyer: true },
      { role: 'Flyer', pose, lift: 2, flyer: false },
      { role: 'Base', pose: 'load', lift: 0, flyer: false },
      { role: 'Main base', pose: 'extension', lift: 0, flyer: false },
      { role: 'Base', pose: 'load', lift: 0, flyer: false },
      { role: 'Back spot', pose: 'high-v', lift: 0, flyer: false },
    ]
  }
  if (formation === 'basket') {
    return [
      { role: 'Flyer', pose, lift: 3, flyer: true },
      { role: 'Side base', pose: 'cradle', lift: 0, flyer: false },
      { role: 'Main base', pose: 'cradle', lift: 0, flyer: false },
      { role: 'Side base', pose: 'cradle', lift: 0, flyer: false },
      { role: 'Back spot', pose: 'high-v', lift: 0, flyer: false },
    ]
  }
  if (formation === 'tumble') {
    return [
      { role: 'Tumbler', pose: 'high-v', lift: 0, flyer: false },
      { role: 'Tumbler', pose, lift: 1, flyer: true },
      { role: 'Tumbler', pose: 'bow', lift: 0, flyer: false },
      { role: 'Tumbler', pose: 'high-v', lift: 0, flyer: false },
    ]
  }
  if (formation === 'jump') {
    return [0, 1, 2, 3].map((index) => ({ role: 'Jumper', pose, lift: 0 as const, flyer: index === 0 }))
  }
  return [0, 1, 2, 3, 4].map((index) => ({ role: 'Dancer', pose, lift: 0 as const, flyer: index === 2 }))
}
