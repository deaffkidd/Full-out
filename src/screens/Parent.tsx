import { useState } from 'react'
import { patternLabel } from '../data/words.ts'
import { formatDuration, weekActivity } from '../lib/letters.ts'
import { useApp } from '../state.tsx'
import { Frame } from '../components/Ui.tsx'

export function ParentGate({ onPass, onBack }: { onPass: () => void; onBack: () => void }) {
  const [puzzle] = useState(() => {
    const a = 11 + Math.floor(Math.random() * 8)
    const b = 6 + Math.floor(Math.random() * 4)
    return { a, b, answer: a * b }
  })
  const [entry, setEntry] = useState('')
  const [miss, setMiss] = useState(false)

  function submit(value = entry) {
    if (Number(value) === puzzle.answer) onPass()
    else {
      setMiss(true)
      setEntry('')
    }
  }

  return (
    <Frame title="Grown-up check" onBack={onBack}>
      <div className="parent gate">
        <h2 className="instruction" data-testid="gate-question">
          What is {puzzle.a} × {puzzle.b}?
        </h2>
        <p className="answer-preview" data-testid="gate-entry">{entry || ' '}</p>
        {miss ? <p className="note">Not quite. Try the math again.</p> : null}
        <div className="pad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'ok'].map((key) => (
            <button
              key={key}
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                if (key === 'clear') {
                  setEntry('')
                  return
                }
                if (key === 'ok') {
                  submit()
                  return
                }
                const next = `${entry}${key}`.slice(0, 4)
                setEntry(next)
              }}
            >
              {key === 'clear' ? 'Clear' : key === 'ok' ? 'OK' : key}
            </button>
          ))}
        </div>
      </div>
    </Frame>
  )
}

export function ParentDash({ onBack }: { onBack: () => void }) {
  const { state, addList, deleteList, reset } = useApp()
  const [name, setName] = useState('')
  const [raw, setRaw] = useState('')
  const [message, setMessage] = useState('')
  const [resetText, setResetText] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const days = weekActivity(state.log)
  const maxMs = Math.max(1, ...days.map((day) => day.ms))
  const trouble = Object.entries(state.words)
    .filter(([, stat]) => !stat.mastered && stat.wrong > 0)
    .sort((a, b) => b[1].wrong - a[1].wrong)
  const mastered = Object.entries(state.words).filter(([, stat]) => stat.mastered)
  const patterns = Object.entries(state.stats.patterns)
    .map(([id, stat]) => {
      const total = stat.correct + stat.wrong
      return {
        id,
        label: patternLabel(id, state.customLists),
        total,
        correct: stat.correct,
        pct: total ? Math.round((stat.correct / total) * 100) : 0,
      }
    })
    .sort((a, b) => b.total - a.total)
  const filled = Object.values(state.routine).filter(Boolean).length

  return (
    <Frame title="Grown-up area" onBack={onBack}>
      <div className="parent can-select" data-testid="parent-dash">
        <section className="stat-grid">
          <article>
            <small>Time practiced</small>
            <strong>{formatDuration(state.stats.ms)}</strong>
          </article>
          <article>
            <small>Streak</small>
            <strong>{state.streak.count} day{state.streak.count === 1 ? '' : 's'}</strong>
          </article>
          <article>
            <small>Practices finished</small>
            <strong>{state.stats.rounds}</strong>
          </article>
          <article>
            <small>Routine</small>
            <strong>{filled} / 7</strong>
          </article>
          <article>
            <small>Team</small>
            <strong>
              L{state.team.level} {state.team.division}
            </strong>
          </article>
          <article>
            <small>Season</small>
            <strong>{state.season.summit ? 'The Summit' : state.season.bid ? 'Bid earned' : `${state.season.results.length} meets`}</strong>
          </article>
        </section>
        <section>
          <h2>This week, in minutes</h2>
          <div className="week">
            {days.map((day) => (
              <div key={day.key}>
                <div className="week-bar">
                  <span style={{ height: day.ms > 0 ? `${Math.max(18, (day.ms / maxMs) * 100)}%` : '0%' }} />
                </div>
                <small>{day.label}</small>
                <small>{day.ms > 0 && day.minutes === 0 ? '<1' : String(day.minutes)}</small>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2>Spelling words</h2>
          <p>
            <strong>{mastered.length}</strong> mastered · <strong>{trouble.length}</strong> still need practice
          </p>
          {mastered.length === 0 && trouble.length === 0 ? <p>Play a spelling round and words will show up here.</p> : null}
          {trouble.length > 0 ? (
            <>
              <h3>Trouble words</h3>
              <div className="word-row">
                {trouble.slice(0, 20).map(([id, stat]) => (
                  <span key={id} className="chip">
                    {labelWord(id)} · missed {stat.wrong}
                  </span>
                ))}
              </div>
            </>
          ) : null}
          {mastered.length > 0 ? (
            <>
              <h3>Mastered</h3>
              <div className="word-row">
                {mastered.map(([id]) => (
                  <span key={id} className="chip on">
                    {labelWord(id)}
                  </span>
                ))}
              </div>
            </>
          ) : null}
        </section>
        <section>
          <h2>Accuracy by pattern</h2>
          {patterns.length === 0 ? <p>Play a spelling round to see patterns.</p> : null}
          {patterns.map((pattern) => (
            <div className="bar-row" key={pattern.id}>
              <span>{pattern.label}</span>
              <div className="bar">
                <span style={{ width: `${pattern.pct}%` }} />
              </div>
              <span>
                {pattern.pct}% · {pattern.correct}/{pattern.total}
              </span>
            </div>
          ))}
        </section>
        <section>
          <h2>Writing</h2>
          <p>
            {state.stats.writingTasks} tasks finished. {state.stats.writingClean} on the first try. {state.stats.writingHelped} needed a look.
          </p>
          {state.samples.length === 0 ? <p>Stories and 3-sentence writes will show here.</p> : null}
          {state.samples.slice().reverse().map((sample) => (
            <article key={sample.at} className="sample">
              <small>{sample.prompt}</small>
              <p>{sample.text}</p>
            </article>
          ))}
        </section>
        <section>
          <h2>Add spelling words</h2>
          <p>One word per line. Add a sentence after a | if you want.</p>
          <label className="field">
            List name
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Meet week words" />
          </label>
          <label className="field">
            Words
            <textarea value={raw} rows={6} onChange={(event) => setRaw(event.target.value)} placeholder={'pyramid | The squad hits a pyramid pose.\nrhythm'} />
          </label>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              const result = addList(name, raw)
              if (result.added === 0) setMessage('Add a name and at least one word.')
              else {
                setMessage(`Added ${result.added} word${result.added === 1 ? '' : 's'}${result.skipped ? `. Skipped ${result.skipped}.` : '.'}`)
                setName('')
                setRaw('')
              }
            }}
          >
            Save list
          </button>
          {message ? <p className="note">{message}</p> : null}
          {state.customLists.map((list) => (
            <div key={list.id} className="list-row">
              <div>
                <strong>{list.name}</strong>
                <span>{list.words.length} words</span>
              </div>
              {confirmId === list.id ? (
                <button className="btn btn-ghost" type="button" onClick={() => { deleteList(list.id); setConfirmId(null) }}>
                  Yes, delete
                </button>
              ) : (
                <button className="btn btn-ghost" type="button" onClick={() => setConfirmId(list.id)}>
                  Delete
                </button>
              )}
            </div>
          ))}
        </section>
        <section>
          <h2>Start over</h2>
          <p>Type RESET to erase practice on this iPad.</p>
          <label className="field">
            Confirm
            <input value={resetText} onChange={(event) => setResetText(event.target.value)} autoCapitalize="characters" />
          </label>
          <button className="btn btn-ghost" type="button" disabled={resetText !== 'RESET'} onClick={() => reset()}>
            Erase progress
          </button>
        </section>
      </div>
    </Frame>
  )
}

function labelWord(id: string): string {
  return id.split(':').at(-1) ?? id
}
