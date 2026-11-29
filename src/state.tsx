import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { setSoundEnabled } from './lib/audio.ts'
import { parseWordList } from './lib/letters.ts'
import { applyMeet, eventById, placeLabel, scoreMeet } from './data/season.ts'
import {
  applySpelling,
  applyWriting,
  buyItem,
  equipItem,
  grantBadges,
  levelUp,
  placeSkill,
  scoreSpelling,
  scoreWriting,
} from './lib/progress.ts'
import { BLOCKS } from './data/craft.ts'
import { freshState, loadState, saveState } from './lib/storage.ts'
import type { AppState, AvatarId, BlockId, CraftPiece, CustomList, Division, MeetResult, PieceCraft, SectionId, SpellResult, Summary, WritingFinish } from './types.ts'

type Store = {
  state: AppState
  saveError: boolean
  onboard: (name: string, avatar: AvatarId, info: { gym: string; team: string; division: Division }) => void
  updateTeam: (patch: { gym?: string; division?: Division; team?: string }) => void
  levelUp: () => boolean
  enterMeet: (eventId: string) => void
  updateSettings: (patch: Partial<AppState['settings']>) => void
  updateProfile: (patch: { name?: string; squad?: string; routineName?: string; avatar?: AvatarId }) => void
  finishSpelling: (results: SpellResult[], ms: number, finished: boolean) => Summary
  finishWriting: (info: WritingFinish) => Summary
  buy: (id: string) => boolean
  equip: (id: string) => void
  place: (section: SectionId, skillId: string) => void
  addList: (name: string, raw: string) => { added: number; skipped: number }
  deleteList: (id: string) => void
  recordBreak: () => void
  addTime: (ms: number) => void
  craftPiece: (piece: CraftPiece, patch: Partial<PieceCraft>, supplyId: string | null, cost: number) => boolean
  setGymOn: (on: boolean) => void
  placeBlock: (index: number, block: BlockId | null) => boolean
  reset: () => void
}

const Ctx = createContext<Store | null>(null)

function closeMeet(state: AppState, accuracy: number, finished: boolean): { state: AppState; meet?: MeetResult } {
  if (!state.season.pending) return { state }
  const meet = scoreMeet(state, state.season.pending, accuracy, finished)
  return { state: grantBadges(applyMeet(state, meet)), meet }
}

function meetHeading(meet: MeetResult): string {
  const event = eventById(meet.eventId)
  return `${placeLabel(meet.place)} at ${event?.name ?? 'the meet'}`
}

function summaryOf(prev: AppState, next: AppState, summary: Omit<Summary, 'streakUp' | 'newBadges'>): Summary {
  return {
    ...summary,
    streakUp: next.streak.last !== prev.streak.last,
    newBadges: next.badges.filter((badge) => !prev.badges.includes(badge)),
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())
  const [saveError, setSaveError] = useState(false)
  const ref = useRef(state)
  ref.current = state

  useEffect(() => {
    setSaveError(!saveState(state))
  }, [state])

  useEffect(() => {
    setSoundEnabled(state.settings.sound)
    document.documentElement.classList.toggle('dyslexia', state.settings.dyslexia)
  }, [state.settings.sound, state.settings.dyslexia])

  const commit = (next: AppState) => {
    ref.current = next
    setState(next)
  }

  const store: Store = {
    state,
    saveError,
    onboard: (name, avatar, info) => {
      const clean = name.trim().slice(0, 16)
      if (!clean) return
      const team = info.team.trim().slice(0, 28) || `${clean}'s Team`
      commit({
        ...ref.current,
        profile: { name: clean, squad: team, created: Date.now() },
        routineName: team,
        equipped: { ...ref.current.equipped, avatar },
        team: { gym: info.gym.trim().slice(0, 28) || 'All Star Athletics', division: info.division, level: 1 },
      })
    },
    updateTeam: (patch) => {
      const curr = ref.current
      const squad = patch.team !== undefined ? patch.team.trim().slice(0, 28) || curr.profile?.squad : curr.profile?.squad
      commit({
        ...curr,
        profile: curr.profile && squad ? { ...curr.profile, squad } : curr.profile,
        team: {
          ...curr.team,
          gym: patch.gym !== undefined ? patch.gym.trim().slice(0, 28) || curr.team.gym : curr.team.gym,
          division: patch.division ?? curr.team.division,
        },
      })
    },
    levelUp: () => {
      const next = levelUp(ref.current)
      if (next === ref.current) return false
      commit(next)
      return true
    },
    enterMeet: (eventId) => {
      const curr = ref.current
      if (curr.season.results.some((result) => result.eventId === eventId)) return
      if (eventId === 'summit' && !curr.season.bid) return
      commit({ ...curr, season: { ...curr.season, pending: eventId } })
    },
    updateSettings: (patch) => commit({ ...ref.current, settings: { ...ref.current.settings, ...patch } }),
    updateProfile: (patch) => {
      const curr = ref.current
      if (!curr.profile) return
      commit({
        ...curr,
        profile: {
          ...curr.profile,
          name: (patch.name ?? curr.profile.name).trim().slice(0, 16) || curr.profile.name,
          squad: (patch.squad ?? curr.profile.squad).trim().slice(0, 28) || curr.profile.squad,
        },
        routineName: (patch.routineName ?? curr.routineName).trim().slice(0, 24) || curr.routineName,
        equipped: patch.avatar ? { ...curr.equipped, avatar: patch.avatar } : curr.equipped,
      })
    },
    finishSpelling: (results, ms, finished) => {
      const prev = ref.current
      const correct = results.filter((result) => result.correct).length
      const closed = closeMeet(applySpelling(prev, results, ms, finished), results.length ? correct / results.length : 0, finished)
      commit(closed.state)
      const scored = scoreSpelling(correct, results.length, finished)
      return summaryOf(prev, closed.state, {
        kind: 'spelling',
        heading: closed.meet ? meetHeading(closed.meet) : !finished ? 'Practice saved.' : scored.perfect ? 'Clean hit!' : '8-count complete!',
        detail: scored.perfect ? 'Every word landed on the first try.' : `${correct} of ${results.length} on the first try.`,
        earned: scored.earned,
        finished,
        meet: closed.meet,
      })
    },
    finishWriting: (info) => {
      const prev = ref.current
      const accuracy = info.tasks ? info.clean / info.tasks : 1
      const closed = closeMeet(applyWriting(prev, info), accuracy, true)
      commit(closed.state)
      return summaryOf(prev, closed.state, {
        kind: 'writing',
        heading: closed.meet ? meetHeading(closed.meet) : info.heading,
        detail: info.detail,
        earned: scoreWriting(info.units),
        finished: true,
        meet: closed.meet,
      })
    },
    buy: (id) => {
      const next = buyItem(ref.current, id)
      if (next === ref.current) return false
      commit(next)
      return true
    },
    equip: (id) => commit(equipItem(ref.current, id)),
    place: (section, skillId) => commit(placeSkill(ref.current, section, skillId)),
    addList: (name, raw) => {
      const parsed = parseWordList(raw)
      const title = name.trim().slice(0, 24)
      if (!title || parsed.words.length === 0) return { added: 0, skipped: parsed.skipped }
      const list: CustomList = { id: `l${Date.now()}`, name: title, words: parsed.words }
      commit({ ...ref.current, customLists: [...ref.current.customLists, list] })
      return { added: parsed.words.length, skipped: parsed.skipped }
    },
    deleteList: (id) => commit({ ...ref.current, customLists: ref.current.customLists.filter((list) => list.id !== id) }),
    recordBreak: () => commit(grantBadges({ ...ref.current, breaks: ref.current.breaks + 1 })),
    craftPiece: (piece, patch, supplyId, cost) => {
      const curr = ref.current
      let next = curr
      if (supplyId && !curr.ownedSupplies.includes(supplyId)) {
        if (curr.counts < cost) return false
        next = { ...curr, counts: curr.counts - cost, ownedSupplies: [...curr.ownedSupplies, supplyId] }
      }
      next = { ...next, craft: { ...next.craft, [piece]: { ...next.craft[piece], ...patch } } }
      commit(next)
      return true
    },
    setGymOn: (on) => commit({ ...ref.current, gymOn: on }),
    placeBlock: (index, block) => {
      const curr = ref.current
      if (index < 0 || index >= curr.gym.length) return false
      let next = curr
      if (block && !curr.ownedBlocks.includes(block)) {
        const cost = BLOCKS.find((item) => item.id === block)?.cost ?? 0
        if (curr.counts < cost) return false
        next = { ...curr, counts: curr.counts - cost, ownedBlocks: [...curr.ownedBlocks, block] }
      }
      const gym = next.gym.slice()
      gym[index] = block
      commit({ ...next, gym })
      return true
    },
    addTime: (ms: number) => {
      if (ms <= 0) return
      const curr = ref.current
      commit({ ...curr, stats: { ...curr.stats, ms: curr.stats.ms + ms } })
    },
    reset: () => commit(freshState()),
  }

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useApp(): Store {
  const value = useContext(Ctx)
  if (!value) throw new Error('useApp needs AppProvider')
  return value
}
