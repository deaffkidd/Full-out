import { useState } from 'react'
import { DYES, GLITTER, PATTERNS, PIECES, STICKERS } from '../data/craft.ts'
import { useApp } from '../state.tsx'
import type { CraftPiece, PatternId, StickerId } from '../types.ts'
import { Stage, featuredPose } from '../components/Stage.tsx'
import { Frame } from '../components/Ui.tsx'

type Tool = 'color' | 'glitter' | 'sticker' | 'pattern'

export function CraftRoom({ onBack }: { onBack: () => void }) {
  const { state, craftPiece } = useApp()
  const [piece, setPiece] = useState<CraftPiece>('uniform')
  const [tool, setTool] = useState<Tool>('color')
  const [note, setNote] = useState('')
  const feature = featuredPose(state.routine)
  const current = state.craft[piece]

  function spend(supplyId: string | null, cost: number, patch: Parameters<typeof craftPiece>[1]) {
    const ok = craftPiece(piece, patch, supplyId, cost)
    if (!ok) setNote(`Need ${cost - state.counts} more counts.`)
    else setNote('')
  }

  return (
    <Frame title="Craft room" onBack={onBack}>
      <div className="maker" data-testid="craft-room">
        <Stage compact previewSign={piece === 'sign'} pose={feature.pose} label={feature.label} sub="Your craft" />
        <div className="maker-tools">
          <p className="tip">Pick a piece, then a craft. It stays on.</p>
          <div className="tabs">
            {PIECES.map((item) => (
              <button key={item.id} className={piece === item.id ? 'chip on' : 'chip'} type="button" data-testid={`piece-${item.id}`} onClick={() => setPiece(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="tabs">
            {([
              ['color', 'Color'],
              ['glitter', 'Glitter'],
              ['sticker', 'Sticker'],
              ['pattern', 'Pattern'],
            ] as const).map(([id, label]) => (
              <button key={id} className={tool === id ? 'chip on' : 'chip'} type="button" data-testid={`tool-${id}`} onClick={() => setTool(id)}>
                {label}
              </button>
            ))}
          </div>
          {note ? <p className="note">{note}</p> : null}
          {tool === 'color' ? (
            <div className="card-grid craft-grid">
              {DYES.map((dye) => {
                const on = current.dye === dye.id
                return (
                  <button
                    key={dye.id}
                    className={on ? 'pick-card selected' : 'pick-card'}
                    type="button"
                    data-testid={`supply-${dye.id}`}
                    onClick={() => spend(dye.cost ? dye.id : null, dye.cost, { dye: dye.id })}
                  >
                    <strong>{dye.name}</strong>
                    <span className="swatch" style={{ background: dye.color }} />
                    <span>{on ? 'On' : dye.cost && !state.ownedSupplies.includes(dye.id) ? `${dye.cost} counts` : 'Use'}</span>
                  </button>
                )
              })}
              <button className="pick-card" type="button" onClick={() => spend(null, 0, { dye: null })}>
                <strong>Locker color</strong>
                <span>Take the dye off</span>
              </button>
            </div>
          ) : null}
          {tool === 'glitter' ? (
            <button
              className="btn btn-primary"
              type="button"
              data-testid="supply-glitter"
              onClick={() => spend(current.glitter ? null : GLITTER.id, current.glitter ? 0 : GLITTER.cost, { glitter: !current.glitter })}
            >
              {current.glitter ? 'Take glitter off' : state.ownedSupplies.includes(GLITTER.id) ? 'Add glitter' : `Add glitter · ${GLITTER.cost} counts`}
            </button>
          ) : null}
          {tool === 'sticker' ? (
            <div className="card-grid craft-grid">
              {STICKERS.map((sticker) => {
                const on = current.sticker === sticker.id
                const owned = state.ownedSupplies.includes(`sticker-${sticker.id}`)
                return (
                  <button
                    key={sticker.id}
                    className={on ? 'pick-card selected' : 'pick-card'}
                    type="button"
                    data-testid={`supply-sticker-${sticker.id}`}
                    onClick={() => spend(`sticker-${sticker.id}`, sticker.cost, { sticker: sticker.id as StickerId })}
                  >
                    <strong>{sticker.name}</strong>
                    <span>{on ? 'On' : owned ? 'Use' : `${sticker.cost} counts`}</span>
                  </button>
                )
              })}
              <button className="pick-card" type="button" onClick={() => spend(null, 0, { sticker: null })}>
                <strong>No sticker</strong>
                <span>Peel it off</span>
              </button>
            </div>
          ) : null}
          {tool === 'pattern' ? (
            <div className="card-grid craft-grid">
              {PATTERNS.map((pattern) => {
                const on = current.pattern === pattern.id
                const owned = state.ownedSupplies.includes(`pattern-${pattern.id}`)
                return (
                  <button
                    key={pattern.id}
                    className={on ? 'pick-card selected' : 'pick-card'}
                    type="button"
                    data-testid={`supply-pattern-${pattern.id}`}
                    onClick={() => spend(`pattern-${pattern.id}`, pattern.cost, { pattern: pattern.id as PatternId })}
                  >
                    <strong>{pattern.name}</strong>
                    <span>{on ? 'On' : owned ? 'Use' : `${pattern.cost} counts`}</span>
                  </button>
                )
              })}
              <button className="pick-card" type="button" onClick={() => spend(null, 0, { pattern: 'none' })}>
                <strong>Plain</strong>
                <span>Clear the pattern</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </Frame>
  )
}
