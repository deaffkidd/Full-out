import { useState } from 'react'
import { BLOCKS } from '../data/craft.ts'
import { useApp } from '../state.tsx'
import type { BlockId } from '../types.ts'
import { BlockCube } from '../components/Blocks.tsx'
import { Stage, featuredPose } from '../components/Stage.tsx'
import { Frame } from '../components/Ui.tsx'

export function Gym({ onBack }: { onBack: () => void }) {
  const { state, setGymOn, placeBlock } = useApp()
  const [brush, setBrush] = useState<BlockId | 'lift'>('pink')
  const [note, setNote] = useState('')
  const feature = featuredPose(state.routine)

  function paint(index: number) {
    const block = brush === 'lift' ? null : brush
    const ok = placeBlock(index, block)
    if (!ok && block) {
      const cost = BLOCKS.find((item) => item.id === block)?.cost ?? 0
      setNote(`Need ${cost - state.counts} more counts for that block.`)
    } else setNote('')
  }

  return (
    <Frame title="Block gym" onBack={onBack}>
      <div className="maker" data-testid="gym-screen">
        <Stage forceGym pose={feature.pose} label={feature.label} sub={state.gymOn ? 'On your mat' : 'Preview'} />
        <div className="maker-tools">
          <button className={state.gymOn ? 'btn btn-gold' : 'btn btn-primary'} type="button" data-testid="gym-toggle" onClick={() => setGymOn(!state.gymOn)}>
            {state.gymOn ? 'Gym is on the mat' : 'Use this gym on the mat'}
          </button>
          <p className="tip">Tap a block, then tap a spot.</p>
          {note ? <p className="note">{note}</p> : null}
          <div className="block-tray">
            {BLOCKS.map((block) => {
              const owned = state.ownedBlocks.includes(block.id)
              return (
                <button
                  key={block.id}
                  className={brush === block.id ? 'block-choice on' : 'block-choice'}
                  type="button"
                  data-testid={`block-${block.id}`}
                  onClick={() => setBrush(block.id)}
                >
                  <BlockCube id={block.id} size={36} />
                  <span>{owned ? block.name : `${block.cost}`}</span>
                </button>
              )
            })}
            <button className={brush === 'lift' ? 'block-choice on' : 'block-choice'} type="button" data-testid="block-lift" onClick={() => setBrush('lift')}>
              <span className="lift-mark">Lift</span>
            </button>
          </div>
          <div className="gym-editor">
            {state.gym.map((block, index) => (
              <button key={index} className="gym-cell" type="button" data-testid={`cell-${index}`} onClick={() => paint(index)}>
                <BlockCube id={block} size={36} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  )
}
