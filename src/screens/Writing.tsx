import { useState } from 'react'
import {
  BUILD_TASKS,
  EXPAND_TASKS,
  FIX_TASKS,
  STORY_TASKS,
  THREE_TASKS,
  WRITE_MODES,
  type BuildTask,
  type ExpandTask,
  type FixTask,
  type FixWord,
  type PromptTask,
} from '../data/writing.ts'
import { playCorrect, speak } from '../lib/audio.ts'
import { sameSentence, shuffle } from '../lib/letters.ts'
import { useApp } from '../state.tsx'
import type { Summary, WriteMode } from '../types.ts'
import { Frame, Pips, RoundTimer, useElapsed } from '../components/Ui.tsx'

const HEADINGS: Record<WriteMode, string> = {
  fix: 'Sentences fixed!',
  build: 'Chant built!',
  expand: 'Sentence leveled up!',
  story: 'Story sparked!',
  three: 'Three sentences done!',
}

export function WritingPick({ onPick, onBack }: { onPick: (mode: WriteMode) => void; onBack: () => void }) {
  return (
    <Frame title="Writing" onBack={onBack}>
      <div className="picker">
        <p className="tip">Short writing for your routine. No microphone.</p>
        <div className="card-grid">
          {WRITE_MODES.map((mode) => (
            <button key={mode.id} className="pick-card" type="button" data-testid={`write-${mode.id}`} onClick={() => onPick(mode.id)}>
              <strong>{mode.title}</strong>
              <span>{mode.detail}</span>
            </button>
          ))}
        </div>
      </div>
    </Frame>
  )
}

export function WritingRound({
  mode,
  onDone,
  onExit,
}: {
  mode: WriteMode
  onDone: (summary: Summary) => void
  onExit: () => void
}) {
  const { state, finishWriting, addTime } = useApp()
  const [tasks] = useState(() => tasksFor(mode, state.season.pending ? 2 : 4))
  const [index, setIndex] = useState(0)
  const [clean, setClean] = useState(0)
  const [helped, setHelped] = useState(0)
  const [marks, setMarks] = useState<boolean[]>([])
  const [leave, setLeave] = useState(false)
  const elapsed = useElapsed()
  const task = tasks[index]
  const title = WRITE_MODES.find((item) => item.id === mode)?.title ?? 'Writing'

  function finish(wasClean: boolean, sample?: { prompt: string; text: string }) {
    const nextClean = clean + (wasClean ? 1 : 0)
    const nextHelped = helped + (wasClean ? 0 : 1)
    if (index + 1 >= tasks.length) {
      const units = mode === 'story' || mode === 'three' ? 3 : tasks.length
      onDone(
        finishWriting({
          ms: elapsed(),
          units,
          tasks: tasks.length,
          clean: nextClean,
          helped: nextHelped,
          heading: HEADINGS[mode],
          detail: nextHelped > 0 ? 'You used a little help and finished.' : 'Clean work on this one.',
          sample,
        }),
      )
      return
    }
    setClean(nextClean)
    setHelped(nextHelped)
    setMarks([...marks, wasClean])
    setIndex(index + 1)
  }

  if (!task) {
    return (
      <Frame title={title} onBack={onExit}>
        <div className="round">
          <p className="instruction">Nothing in this set yet.</p>
        </div>
      </Frame>
    )
  }

  return (
    <Frame title={title} onBack={() => setLeave(true)}>
      <div className="round" data-testid="writing-round">
        <Pips total={tasks.length} index={index} marks={marks} />
        {state.settings.timer ? <RoundTimer /> : null}
        {mode === 'fix' ? <FixCard key={task.id} task={task as FixTask} onDone={(wasClean) => finish(wasClean)} /> : null}
        {mode === 'build' ? <BuildCard key={task.id} task={task as BuildTask} onDone={(wasClean) => finish(wasClean)} /> : null}
        {mode === 'expand' ? <ExpandCard key={task.id} task={task as ExpandTask} onDone={() => finish(true)} /> : null}
        {mode === 'story' || mode === 'three' ? (
          <PromptCard
            key={task.id}
            task={task as PromptTask}
            sentences={mode === 'three' ? 3 : 1}
            onDone={(text) => finish(true, { prompt: (task as PromptTask).prompt, text })}
          />
        ) : null}
      </div>
      {leave ? (
        <div className="modal-back">
          <div className="modal">
            <h2>Leave this practice?</h2>
            <p>It will not count yet. You can start a new one any time.</p>
            <button className="btn btn-primary" type="button" onClick={() => setLeave(false)}>
              Keep going
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                addTime(elapsed())
                onExit()
              }}
            >
              Leave
            </button>
          </div>
        </div>
      ) : null}
    </Frame>
  )
}

function tasksFor(mode: WriteMode, count: number): (FixTask | BuildTask | ExpandTask | PromptTask)[] {
  if (mode === 'fix') return shuffle(FIX_TASKS).slice(0, count)
  if (mode === 'build') return shuffle(BUILD_TASKS).slice(0, count)
  if (mode === 'expand') return shuffle(EXPAND_TASKS).slice(0, count)
  if (mode === 'story') return shuffle(STORY_TASKS).slice(0, 1)
  return shuffle(THREE_TASKS).slice(0, 1)
}

function FixCard({ task, onDone }: { task: FixTask; onDone: (clean: boolean) => void }) {
  const steps = stepsFor(task)
  const [words, setWords] = useState(task.words)
  const [end, setEnd] = useState(task.end)
  const [stepIndex, setStepIndex] = useState(0)
  const [helped, setHelped] = useState(false)
  const [tries, setTries] = useState(0)
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const step = steps[stepIndex]
  const markedIndex = step && step.index >= 0 && (step.kind === 'spell' || step.kind === 'cap') ? step.index : null

  function advance(didHelp: boolean) {
    const nextHelp = helped || didHelp
    setHelped(nextHelp)
    setTries(0)
    setNote('')
    if (stepIndex + 1 >= steps.length) {
      setDone(true)
      playCorrect()
    } else setStepIndex(stepIndex + 1)
  }

  return (
    <div data-testid="fix-card">
      <p className="prompt live-sentence" data-testid="fix-sentence">
        {words.map((word, index) => (
          <span key={`${word.correct}-${index}`}>
            {index > 0 ? ' ' : null}
            <span className={markedIndex === index ? 'target-word' : undefined} data-testid={markedIndex === index ? 'target-word' : undefined}>
              {word.text}
            </span>
          </span>
        ))}
        {end}
      </p>
      {done || !step ? (
        <div className="feedback yes">
          <p className="note">{helped ? 'Fixed. Nice work.' : 'Clean sentence!'}</p>
          <button className="btn btn-primary" type="button" data-testid="next" onClick={() => onDone(!helped)}>
            Next
          </button>
        </div>
      ) : (
        <>
          {step.kind === 'cap' ? (
            <>
              <h2 className="instruction">Tap the word that needs a capital.</h2>
              <div className="word-row">
                {words.map((word, index) => (
                  <button
                    key={`${word.text}-${index}`}
                    className="chip"
                    type="button"
                    onClick={() => {
                      if (index === step.index) {
                        updateWord(words, setWords, index)
                        advance(tries > 0)
                      } else if (tries === 0) {
                        setTries(1)
                        setNote('Look at the first word.')
                      } else {
                        updateWord(words, setWords, step.index)
                        setNote('Sentences start with a capital.')
                        advance(true)
                      }
                    }}
                  >
                    {word.text}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {step.kind === 'spell' ? (
            <SpellStep
              word={words[step.index]!}
              tries={tries}
              onTry={() => setTries(1)}
              onPick={(correct, firstTry) => {
                if (correct) {
                  updateWord(words, setWords, step.index)
                  advance(!firstTry || tries > 0)
                } else if (tries === 0) {
                  setTries(1)
                  setNote('Look again. One of these is the real spelling.')
                } else {
                  updateWord(words, setWords, step.index)
                  setNote(`The spelling is ${words[step.index]?.correct}.`)
                  advance(true)
                }
              }}
            />
          ) : null}
          {step.kind === 'end' ? (
            <>
              <h2 className="instruction">Pick the end mark.</h2>
              <div className="choices end-marks">
                {(['.', '!', '?'] as const).map((mark) => (
                  <button
                    key={mark}
                    className="btn choice"
                    type="button"
                    onClick={() => {
                      if (mark === task.correctEnd) {
                        setEnd(mark)
                        advance(tries > 0)
                      } else if (tries === 0) {
                        setTries(1)
                        setNote('Read it again. Is it telling, excited, or asking?')
                      } else {
                        setEnd(task.correctEnd)
                        setNote(endHelp(task.correctEnd))
                        advance(true)
                      }
                    }}
                  >
                    {mark}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          {note ? <p className="note">{note}</p> : null}
        </>
      )}
    </div>
  )
}

function SpellStep({
  word,
  tries,
  onPick,
  onTry,
}: {
  word: FixWord
  tries: number
  onTry: () => void
  onPick: (correct: boolean, firstTry: boolean) => void
}) {
  const [options] = useState(() => shuffle(word.options ?? [word.correct, word.text, `${word.correct}e`]))
  return (
    <>
      <h2 className="instruction">Pick the spelling of the highlighted word.</h2>
      <div className="choices">
        {options.map((option) => (
          <button
            key={option}
            className="btn choice"
            type="button"
            data-testid="choice"
            onClick={() => {
              const correct = option === word.correct
              if (!correct) onTry()
              onPick(correct, tries === 0)
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </>
  )
}

function updateWord(words: FixWord[], setWords: (words: FixWord[]) => void, index: number) {
  const next = words.slice()
  const current = next[index]
  if (!current) return
  next[index] = { ...current, text: current.correct }
  setWords(next)
}

function stepsFor(task: FixTask): { kind: 'cap' | 'spell' | 'end'; index: number }[] {
  const steps: { kind: 'cap' | 'spell' | 'end'; index: number }[] = []
  task.words.forEach((word, index) => {
    if (word.text !== word.correct && word.text.toLowerCase() === word.correct.toLowerCase()) steps.push({ kind: 'cap', index })
  })
  task.words.forEach((word, index) => {
    if (word.text.toLowerCase() !== word.correct.toLowerCase()) steps.push({ kind: 'spell', index })
  })
  if (task.end !== task.correctEnd) steps.push({ kind: 'end', index: -1 })
  return steps
}

function endHelp(mark: '.' | '!' | '?'): string {
  if (mark === '?') return 'This one asks something, so it ends with a question mark.'
  if (mark === '!') return 'This one is excited, so it ends with an exclamation mark.'
  return 'This one tells something, so it ends with a period.'
}

function BuildCard({ task, onDone }: { task: BuildTask; onDone: (clean: boolean) => void }) {
  const [bank, setBank] = useState(() => shuffle(task.tokens.map((token, index) => ({ id: index, token }))))
  const [placed, setPlaced] = useState<{ id: number; token: string }[]>([])
  const [phase, setPhase] = useState<'ask' | 'no' | 'yes'>('ask')
  const [helped, setHelped] = useState(false)

  function check() {
    if (sameSentence(placed.map((item) => item.token), task.answer)) {
      setPhase('yes')
      playCorrect()
    } else {
      setPhase('no')
      setHelped(true)
    }
  }

  return (
    <div>
      <h2 className="instruction">{task.clue}</h2>
      <div className="sound-row">
        <button className="btn btn-ghost" type="button" onClick={() => speak(task.answer, 0.9)}>
          Hear the chant
        </button>
      </div>
      <div className="slot-line">
        {placed.length === 0 ? <span className="ghost">Tap words below</span> : null}
        {placed.map((item) => (
          <button
            key={item.id}
            className="chip"
            type="button"
            onClick={() => {
              if (phase === 'yes') return
              setPlaced(placed.filter((piece) => piece.id !== item.id))
              setBank([...bank, item])
            }}
          >
            {item.token}
          </button>
        ))}
      </div>
      {phase !== 'yes' ? (
        <div className="word-row">
          {bank.map((item) => (
            <button
              key={item.id}
              className="chip"
              type="button"
              onClick={() => {
                setPlaced([...placed, item])
                setBank(bank.filter((piece) => piece.id !== item.id))
                if (phase === 'no') setPhase('ask')
              }}
            >
              {item.token}
            </button>
          ))}
        </div>
      ) : null}
      {phase === 'no' ? (
        <div className="feedback no">
          <p className="note">Here is one way to say it.</p>
          <div className="poster poster-sm">{task.answer}</div>
        </div>
      ) : null}
      {phase === 'yes' ? <p className="note">{helped ? 'Locked in.' : 'That chant works.'}</p> : null}
      <div className="round-actions">
        {phase === 'ask' ? (
          <button className="btn btn-primary" type="button" data-testid="check" onClick={check}>
            Check
          </button>
        ) : null}
        {phase === 'no' ? (
          <>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setPlaced([])
                setBank(shuffle(task.tokens.map((token, index) => ({ id: index, token }))))
                setPhase('ask')
              }}
            >
              Build it once
            </button>
            <button className="btn btn-ghost" type="button" data-testid="next" onClick={() => onDone(false)}>
              Next chant
            </button>
          </>
        ) : null}
        {phase === 'yes' ? (
          <button className="btn btn-primary" type="button" data-testid="next" onClick={() => onDone(!helped)}>
            Next
          </button>
        ) : null}
      </div>
    </div>
  )
}

function ExpandCard({ task, onDone }: { task: ExpandTask; onDone: () => void }) {
  const [pick, setPick] = useState<string | null>(null)
  const [own, setOwn] = useState('')
  const typed = /^[a-zA-Z]{3,16}$/.test(own.trim()) ? own.trim() : ''
  const chosen = typed
    ? { word: typed, result: `${task.base.replace(/\.$/, '')} and ${typed}.` }
    : task.choices.find((choice) => choice.word === pick)
  return (
    <div>
      <h2 className="instruction">Add a describing word.</h2>
      <p className="prompt">{task.base}</p>
      <div className="word-row">
        {task.choices.map((choice) => (
          <button key={choice.word} className={pick === choice.word && !typed ? 'chip on' : 'chip'} type="button" onClick={() => setPick(choice.word)}>
            {choice.word}
          </button>
        ))}
      </div>
      <label className="field">
        Or type your own
        <input value={own} autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(event) => setOwn(event.target.value)} />
      </label>
      {chosen ? <p className="poster poster-sm">{chosen.result}</p> : null}
      <div className="round-actions">
        <button
          className="btn btn-primary"
          type="button"
          data-testid="check"
          disabled={!chosen}
          onClick={() => {
            playCorrect()
            onDone()
          }}
        >
          Add it
        </button>
      </div>
    </div>
  )
}

function PromptCard({
  task,
  sentences,
  onDone,
}: {
  task: PromptTask
  sentences: 1 | 3
  onDone: (text: string) => void
}) {
  const [boxes, setBoxes] = useState<string[]>(() => Array.from({ length: sentences }, () => ''))
  const [sense, setSense] = useState(false)
  const [nudge, setNudge] = useState('')
  const reports = boxes.map((box) => sentenceReport(box, sentences === 1 ? 8 : 3))
  const ready = reports.every((report) => report.capital && report.end && report.enough) && sense

  function insert(word: string) {
    setBoxes((current) => {
      const next = current.slice()
      const target = Math.max(0, next.findIndex((box) => box.trim().length === 0))
      const index = target === -1 ? 0 : target
      const base = next[index] ?? ''
      next[index] = `${base}${base && !base.endsWith(' ') ? ' ' : ''}${word}`
      return next
    })
  }

  return (
    <div>
      <h2 className="instruction">{sentences === 3 ? 'Write 3 sentences.' : 'Write a few sentences.'}</h2>
      <p className="prompt">{task.prompt}</p>
      <div className="word-row">
        {task.bank.map((word) => (
          <button key={word} className="chip" type="button" onClick={() => insert(word)}>
            {word}
          </button>
        ))}
      </div>
      {boxes.map((box, index) => {
        const report = reports[index]!
        return (
          <label key={index} className="field">
            {sentences === 3 ? `Sentence ${index + 1}` : 'Your writing'}
            <textarea
              value={box}
              rows={sentences === 3 ? 2 : 5}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              data-testid={sentences === 3 ? `sentence-${index + 1}` : 'story-box'}
              onChange={(event) => {
                const next = boxes.slice()
                next[index] = event.target.value
                setBoxes(next)
              }}
            />
            <span className="check-row">
              <em className={report.capital ? 'ok' : ''}>Capital</em>
              <em className={report.end ? 'ok' : ''}>End mark</em>
              <em className={report.enough ? 'ok' : ''}>{sentences === 3 ? 'A few words' : 'A little longer'}</em>
            </span>
          </label>
        )
      })}
      <button className={sense ? 'chip on' : 'chip'} type="button" data-testid="makes-sense" onClick={() => setSense((value) => !value)}>
        {sense ? 'It makes sense' : 'I can read it and it makes sense'}
      </button>
      {boxes[0]?.trim() === '' ? (
        <button className="text-btn" type="button" onClick={() => setBoxes((current) => {
          const next = current.slice()
          next[0] = task.starter
          return next
        })}>
          Use a starter
        </button>
      ) : null}
      {nudge ? <p className="note">{nudge}</p> : null}
      <div className="round-actions">
        <button
          className="btn btn-primary"
          type="button"
          data-testid="check"
          onClick={() => {
            if (!ready) {
              const missing = reports.findIndex((report) => !report.capital || !report.end || !report.enough)
              if (missing >= 0) {
                const report = reports[missing]!
                if (!report.capital) setNudge(`Start sentence ${missing + 1} with a capital letter.`)
                else if (!report.end) setNudge(`End sentence ${missing + 1} with . ! or ?`)
                else setNudge(sentences === 3 ? 'Add a few more words to each sentence.' : 'Add a little more.')
              } else if (!sense) setNudge('Tap the check when it makes sense to you.')
              return
            }
            playCorrect()
            onDone(boxes.map((box) => box.trim()).filter(Boolean).join(' '))
          }}
        >
          Done
        </button>
      </div>
    </div>
  )
}

function sentenceReport(value: string, minWords: number): { capital: boolean; end: boolean; enough: boolean } {
  const text = value.trim()
  return {
    capital: /^[A-Z]/.test(text),
    end: /[.!?]$/.test(text),
    enough: text.split(/\s+/).filter(Boolean).length >= minWords,
  }
}
