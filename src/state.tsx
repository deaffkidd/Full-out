import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { setSoundEnabled } from './lib/audio.ts'
import { parseWordList } from './lib/letters.ts'
import {
  applySpelling,
  applyWriting,
  buyItem,
  equipItem,
  grantBadges,
  placeSkill,
  scoreSpelling,
  scoreWriting,
} from './lib/progress.ts'
import { BLOCKS } from './data/craft.ts'
import { freshState, loadState, saveState } from './lib/storage.ts'
import type { AppState, AvatarId, BlockId, CraftPiece, CustomList, PieceCraft, SectionId, SpellResult, Summary, WritingFinish } from './types.ts'

type Store = {
  state: AppState
  saveError: boolean
  onboard: (name: string, avatar: AvatarId) => void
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
    onboard: (name, avatar) => {
      const clean = name.trim().slice(0, 16)
      if (!clean) return
      commit({
        ...ref.current,
        profile: { name: clean, squad: `${clean}'s Squad`.slice(0, 28), created: Date.now() },
        equipped: { ...ref.current.equipped, avatar },
      })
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
      const next = applySpelling(prev, results, ms, finished)
      commit(next)
      const correct = results.filter((result) => result.correct).length
      const scored = scoreSpelling(correct, results.length, finished)
      return {
        kind: 'spelling',
        heading: !finished ? 'Practice saved.' : scored.perfect ? 'Clean hit!' : '8-count complete!',
        detail: scored.perfect ? 'Every word landed on the first try.' : `${correct} of ${results.length} on the first try.`,
        earned: scored.earned,
        finished,
        streakUp: next.streak.last !== prev.streak.last,
        newBadges: next.badges.filter((badge) => !prev.badges.includes(badge)),
      }
    },
    finishWriting: (info) => {
      const prev = ref.current
      const next = applyWriting(prev, info)
      commit(next)
      return {
        kind: 'writing',
        heading: info.heading,
        detail: info.detail,
        earned: scoreWriting(info.units),
        finished: true,
        streakUp: next.streak.last !== prev.streak.last,
        newBadges: next.badges.filter((badge) => !prev.badges.includes(badge)),
      }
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
