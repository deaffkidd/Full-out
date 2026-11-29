import { useEffect, useRef, useState } from 'react'
import type { PoseId } from '../types.ts'
import { useApp } from '../state.tsx'
import { Stage } from '../components/Stage.tsx'
import { Frame } from '../components/Ui.tsx'

const MOVES: { pose: PoseId; title: string; text: string }[] = [
  { pose: 'high-v', title: 'High V', text: 'Reach both arms up into a V. Keep your shoulders soft.' },
  { pose: 't', title: 'T and down', text: 'Make a T, then lower your arms. Do it slow, two times.' },
  { pose: 'clap', title: 'Shake the poms', text: 'Shake your hands like poms, then clap once.' },
  { pose: 'bow', title: 'Fold and breathe', text: 'Fold forward only as far as feels good. Breathe out.' },
  { pose: 'load', title: 'Count breath', text: 'Arms reach up. Breathe in for 4 counts, out for 4.' },
]

export function BrainBreak({ onBack }: { onBack: () => void }) {
  const { recordBreak } = useApp()
  const [move] = useState(() => MOVES[Math.floor(Math.random() * MOVES.length)] ?? MOVES[0])
  const [left, setLeft] = useState(30)
  const [done, setDone] = useState(false)
  const counted = useRef(false)

  useEffect(() => {
    const id = window.setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(id)
  }, [])

  function finish() {
    if (!counted.current) {
      counted.current = true
      recordBreak()
    }
    setDone(true)
  }

  return (
    <Frame title="Brain break" onBack={onBack}>
      <div className="watch">
        <Stage pose={move.pose} label={move.title} sub={done ? 'Body ready.' : `${left}s`} />
        <h2 className="instruction">{done ? 'Shake it out. Ready when you are.' : move.text}</h2>
        <div className="split">
          <button className="btn btn-primary" type="button" data-testid="break-done" onClick={done ? onBack : finish}>
            {done ? 'Back to the mat' : 'Done'}
          </button>
          {!done ? (
            <button className="btn btn-ghost" type="button" onClick={onBack}>
              Skip
            </button>
          ) : null}
        </div>
      </div>
    </Frame>
  )
}
