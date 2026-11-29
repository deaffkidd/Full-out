import { useState } from 'react'
import { playUnlock } from '../lib/audio.ts'
import { nextReward } from '../lib/progress.ts'
import { useApp } from '../state.tsx'
import type { PoseId, Summary } from '../types.ts'
import { Stage, featuredPose } from '../components/Stage.tsx'
import { Confetti, Frame, Meter, badgeName } from '../components/Ui.tsx'

export function Celebrate({
  summary,
  onHome,
  onWatch,
  onBreak,
}: {
  summary: Summary
  onHome: () => void
  onWatch: () => void
  onBreak: () => void
}) {
  const { state, buy } = useApp()
  const reward = nextReward(state)
  const [added, setAdded] = useState<{ name: string; placed: boolean; pose?: PoseId } | null>(null)
  const feature = featuredPose(state.routine)
  const pose = added?.pose ?? feature.pose
  const canBuy = !!reward && state.counts >= reward.cost

  return (
    <Frame title="Nice work" onBack={onHome}>
      <Confetti show />
      <div className="celebrate" data-testid="celebrate">
        <div>
          <h2 className="instruction">{summary.heading}</h2>
          <p className="prompt">{summary.detail}</p>
          {summary.streakUp ? <p className="streak-pop">Day {state.streak.count} on the mat</p> : null}
          <p className="earned">+{summary.earned} counts</p>
          {summary.newBadges.length > 0 ? (
            <p className="note">New badge: {summary.newBadges.map(badgeName).join(', ')}</p>
          ) : null}
        </div>
        <Stage compact pose={pose} label={added?.name ?? feature.label} />
        {!added && reward ? (
          <div className="offer">
            <p className="kicker">{reward.kind === 'skill' ? 'New move' : 'New look'}</p>
            <h3>{reward.name}</h3>
            <p>{reward.blurb}</p>
            {canBuy ? (
              <>
                <button
                  className="btn btn-primary"
                  type="button"
                  data-testid="add-reward"
                  onClick={() => {
                    const section = reward.section
                    const wasEmpty = section ? !state.routine[section] : false
                    if (!buy(reward.id)) return
                    playUnlock()
                    setAdded({
                      name: reward.name,
                      placed: reward.kind === 'skill' && wasEmpty,
                      pose: reward.pose,
                    })
                  }}
                >
                  Add it · {reward.cost} counts
                </button>
                <button className="btn btn-ghost" type="button" data-testid="later" onClick={onHome}>
                  Save my counts
                </button>
              </>
            ) : (
              <>
                <Meter have={state.counts} need={reward.cost} />
                <p className="hint-line">
                  {reward.cost - state.counts} more counts for {reward.name}.
                </p>
              </>
            )}
          </div>
        ) : null}
        {added ? <p className="note">{added.placed ? `${added.name} is in your routine.` : `${added.name} is in your locker. Swap it in when you want.`}</p> : null}
        {!reward && !added ? <p className="note">You own every move and look. The routine is yours to swap.</p> : null}
        <div className="split">
          <button className="btn btn-navy" type="button" data-testid="watch-now" onClick={onWatch}>
            Watch routine
          </button>
          <button className="btn btn-ghost" type="button" onClick={onBreak}>
            Brain break
          </button>
        </div>
        <button className="btn btn-gold" type="button" data-testid="go-home" onClick={onHome}>
          Back to the mat
        </button>
      </div>
    </Frame>
  )
}
