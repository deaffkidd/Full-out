import { SECTIONS, getItem } from '../data/catalog.ts'
import { nextReward } from '../lib/progress.ts'
import { useApp } from '../state.tsx'
import type { SectionId, Summary, WriteMode } from '../types.ts'
import { Stage, featuredPose } from '../components/Stage.tsx'
import { Frame, Meter } from '../components/Ui.tsx'

export type Route =
  | { name: 'home' }
  | { name: 'spell-pick' }
  | { name: 'spell'; listId: string }
  | { name: 'write-pick' }
  | { name: 'write'; mode: WriteMode }
  | { name: 'celebrate'; summary: Summary }
  | { name: 'watch' }
  | { name: 'season' }
  | { name: 'locker'; section?: SectionId }
  | { name: 'craft' }
  | { name: 'gym' }
  | { name: 'brain' }
  | { name: 'gate' }
  | { name: 'parent' }

export function Home({ go }: { go: (route: Route) => void }) {
  const { state } = useApp()
  const reward = nextReward(state)
  const feature = featuredPose(state.routine)
  const filled = Object.values(state.routine).filter(Boolean).length
  return (
    <Frame>
      <div className="home">
        <section className="routine-board">
          <div className="board-head">
            <div>
              <p className="kicker">{state.profile?.squad}</p>
              <h2>Your routine</h2>
            </div>
            <p className="filled">{filled} of 7 · Level {state.team.level} {state.team.division}</p>
          </div>
          <div className="slots">
            {SECTIONS.map((section) => {
              const skill = getItem(state.routine[section.id])
              return (
                <button
                  key={section.id}
                  className={skill ? 'slot' : 'slot open'}
                  type="button"
                  onClick={() => go({ name: 'locker', section: section.id })}
                >
                  <small>{section.label}</small>
                  <strong>{skill?.name ?? 'Open'}</strong>
                </button>
              )
            })}
          </div>
          {reward ? (
            <div className="next-reward">
              <div>
                <small>Next up</small>
                <strong>{reward.name}</strong>
              </div>
              <Meter have={state.counts} need={reward.cost} />
              <span>
                {Math.min(state.counts, reward.cost)}/{reward.cost}
              </span>
            </div>
          ) : (
            <p className="tip">Your routine book is full. Swap moves any time.</p>
          )}
        </section>
        <div className="home-main">
          <Stage pose={feature.pose} formation={feature.formation} label={feature.label} sub={`${state.team.gym} · Level ${state.team.level} ${state.team.division}`} />
          <div className="action-stack">
            <p className="coach-line">Practice points unlock the next all-star skill.</p>
            <button className="btn btn-primary btn-xl" type="button" data-testid="start-spelling" onClick={() => go({ name: 'spell-pick' })}>
              Practice spelling
            </button>
            <button className="btn btn-gold btn-xl" type="button" data-testid="start-writing" onClick={() => go({ name: 'write-pick' })}>
              Practice writing
            </button>
            <button className="btn btn-navy btn-xl" type="button" data-testid="watch-routine" onClick={() => go({ name: 'watch' })}>
              Watch routine
            </button>
            <button className="btn btn-primary btn-xl" type="button" data-testid="open-season" onClick={() => go({ name: 'season' })}>
              {state.season.pending ? 'Competition day' : 'Season'}
            </button>
            <div className="mini-actions">
              <button className="btn btn-ghost" type="button" data-testid="open-craft" onClick={() => go({ name: 'craft' })}>
                Craft room
              </button>
              <button className="btn btn-ghost" type="button" data-testid="open-gym" onClick={() => go({ name: 'gym' })}>
                Block gym
              </button>
              <button className="btn btn-ghost" type="button" data-testid="brain-break" onClick={() => go({ name: 'brain' })}>
                Brain break
              </button>
              <button className="btn btn-ghost" type="button" data-testid="open-skills" onClick={() => go({ name: 'locker' })}>
                Skills
              </button>
            </div>
            <button className="text-btn" type="button" data-testid="parent-link" onClick={() => go({ name: 'gate' })}>
              Grown-up area
            </button>
          </div>
        </div>
      </div>
    </Frame>
  )
}
