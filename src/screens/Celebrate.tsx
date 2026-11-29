import { useState } from 'react'
import { playUnlock } from '../lib/audio.ts'
import { nextReward } from '../lib/progress.ts'
import { useApp } from '../state.tsx'
import { eventById, placeLabel } from '../data/season.ts'
import type { MeetResult, PoseId, Summary } from '../types.ts'
import { Stage, featuredPose } from '../components/Stage.tsx'
import { Confetti, Frame, Meter, badgeName } from '../components/Ui.tsx'

function ScoreCard({ meet }: { meet: MeetResult }) {
  const event = eventById(meet.eventId)
  return (
    <div className="score-sheet" data-testid="score-sheet">
      <p className="kicker">{event?.name}</p>
      <h3>
        {placeLabel(meet.place)} · {meet.score}
      </h3>
      <p>Building {meet.building}</p>
      <p>Tumbling {meet.tumbling}</p>
      <p>Overall {meet.overall}</p>
      <p>Execution {meet.execution}</p>
      <p>
        {meet.deductionLabel}
        {meet.deduction ? ` −${meet.deduction}` : ''}
      </p>
    </div>
  )
}

export function Celebrate({
  summary,
  onHome,
  onWatch,
  onBreak,
  onSeason,
}: {
  summary: Summary
  onHome: () => void
  onWatch: () => void
  onBreak: () => void
  onSeason: () => void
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
          <p className="earned">+{summary.earned} points</p>
          {summary.meet ? <ScoreCard meet={summary.meet} /> : null}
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
                  Add it · {reward.cost} points
                </button>
                <button className="btn btn-ghost" type="button" data-testid="later" onClick={onHome}>
                  Save my points
                </button>
              </>
            ) : (
              <>
                <Meter have={state.counts} need={reward.cost} />
                <p className="hint-line">
                  {reward.cost - state.counts} more points for {reward.name}.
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
        {summary.meet ? (
          <button className="btn btn-navy" type="button" data-testid="back-season" onClick={onSeason}>
            Season path
          </button>
        ) : null}
        <button className="btn btn-gold" type="button" data-testid="go-home" onClick={onHome}>
          Back to the floor
        </button>
      </div>
    </Frame>
  )
}
