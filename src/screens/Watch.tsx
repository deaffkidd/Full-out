import { useEffect, useMemo, useState } from 'react'
import { SECTIONS, getItem } from '../data/catalog.ts'
import { playCheer, playTick, speak } from '../lib/audio.ts'
import { useApp } from '../state.tsx'
import { Stage } from '../components/Stage.tsx'
import { Confetti, Frame } from '../components/Ui.tsx'

export function Watch({ onBack }: { onBack: () => void }) {
  const { state } = useApp()
  const sequence = useMemo(
    () =>
      SECTIONS.flatMap((section) => {
        const item = getItem(state.routine[section.id])
        return item?.kind === 'skill' ? [{ section, item }] : []
      }),
    [state.routine],
  )
  const [step, setStep] = useState(0)
  const [tick, setTick] = useState(-1)
  const [done, setDone] = useState(false)
  const current = sequence[step]

  useEffect(() => {
    const showing = sequence[step]
    if (showing && !done) speak(`${showing.section.label}. ${showing.item.name}`)
  }, [step, done, sequence])

  useEffect(() => {
    if (done || !sequence[step]) return
    let count = -1
    let hold = 0
    const id = window.setInterval(() => {
      count += 1
      if (count < 8) {
        setTick(count)
        playTick()
      } else {
        window.clearInterval(id)
        hold = window.setTimeout(() => {
          if (step + 1 >= sequence.length) {
            setDone(true)
            playCheer()
          } else {
            setTick(-1)
            setStep(step + 1)
          }
        }, 650)
      }
    }, 420)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(hold)
    }
  }, [step, done, sequence])

  return (
    <Frame title="Watch" onBack={onBack}>
      <div className="watch">
        {done ? <Confetti show /> : null}
        <Stage
          pose={current?.item.pose ?? 'high-v'}
          formation={current?.item.formation ?? 'stunt'}
          label={done ? 'Full out!' : current?.item.name}
          sub={done ? `${state.team.gym} · ${state.profile?.squad}` : current?.section.label}
          tick={done ? 7 : tick}
          showCounts
        />
        <div className="mini-slots">
          {SECTIONS.map((section, index) => {
            const active = sequence[step]?.section.id === section.id && !done
            const skill = getItem(state.routine[section.id])
            return (
              <span key={section.id} className={active ? 'mini on' : 'mini'}>
                {index + 1}. {skill?.name ?? 'Open'}
              </span>
            )
          })}
        </div>
        {done ? (
          <div className="split">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setDone(false)
                setStep(0)
                setTick(-1)
              }}
            >
              Watch again
            </button>
            <button className="btn btn-ghost" type="button" onClick={onBack}>
              Back to the mat
            </button>
          </div>
        ) : (
          <p className="hint-line">2:30 routine. Open parts are skipped. Real skills are learned with a coach.</p>
        )}
      </div>
    </Frame>
  )
}
