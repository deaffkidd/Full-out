import { useEffect, useRef, useState } from 'react'
import { listMeta, poolFor } from '../data/words.ts'
import { playAlmost, playCorrect, speak, cancelSpeak } from '../lib/audio.ts'
import {
  activityFor,
  blankIndexes,
  choicesFor,
  cloze,
  extraLetters,
  sameWord,
  shuffle,
} from '../lib/letters.ts'
import { buildQueue } from '../lib/progress.ts'
import { useApp } from '../state.tsx'
import type { SpellActivity, SpellResult, Summary, WordItem } from '../types.ts'
import { Frame, Pips, RoundTimer, useElapsed } from '../components/Ui.tsx'

type Token = { id: string; letter: string }

const HELP: Record<SpellActivity, string> = {
  type: 'Type the word you hear.',
  unscramble: 'Tap the letters in order.',
  missing: 'Fill the missing letters.',
  pick: 'Tap the correct spelling.',
  tiles: 'Build the word you hear.',
}

export function SpellingRound({
  listId,
  onDone,
  onExit,
}: {
  listId: string
  onDone: (summary: Summary) => void
  onExit: () => void
}) {
  const { state, finishSpelling } = useApp()
  const meta = listMeta(listId, state.customLists)
  const [queue] = useState(() => buildQueue(poolFor(listId, state.customLists), state.words, state.session, state.season.pending ? 3 : 6))
  const [index, setIndex] = useState(0)
  const [leave, setLeave] = useState(false)
  const [slow, setSlow] = useState(false)
  const elapsed = useElapsed()
  const resultsRef = useRef<SpellResult[]>([])
  const [marks, setMarks] = useState<boolean[]>([])
  const closed = useRef(false)
  const word = queue[index]
  const activity: SpellActivity = word ? activityFor(word, index) : 'pick'

  const [phase, setPhase] = useState<'ask' | 'yes' | 'no'>('ask')
  const [text, setText] = useState('')
  const [hint, setHint] = useState(false)
  const [retry, setRetry] = useState(false)
  const [retryUsed, setRetryUsed] = useState(false)
  const [note, setNote] = useState('')
  const [bank, setBank] = useState<Token[]>(() => (queue[0] ? makeBank(queue[0], activityFor(queue[0], 0), 0) : []))
  const [placed, setPlaced] = useState<Token[]>([])
  const [filled, setFilled] = useState<(Token | null)[]>(() =>
    queue[0] ? blankIndexes(queue[0].word).map(() => null) : [],
  )
  const [choices, setChoices] = useState<string[]>(() => (queue[0] ? choicesFor(queue[0]) : []))
  const [seen, setSeen] = useState(0)

  if (word && seen !== index) {
    setSeen(index)
    setPhase('ask')
    setText('')
    setHint(false)
    setRetry(false)
    setRetryUsed(false)
    setNote('')
    setPlaced([])
    setBank(makeBank(word, activity, index))
    setFilled(blankIndexes(word.word).map(() => null))
    setChoices(choicesFor(word))
  }

  useEffect(() => {
    if (!word) return
    const rate = slow ? 0.68 : 0.92
    if (phase === 'ask') {
      const line = activity === 'pick' || word.group ? `${word.word}. ${word.sentence}` : word.word
      speak(line, rate)
    } else speak(word.word, rate)
    return () => cancelSpeak()
  }, [index, phase, slow, word, activity, state.settings.sound])

  if (!word) {
    return (
      <Frame title="Spelling" onBack={onExit}>
        <div className="round">
          <p className="instruction">This word list is empty.</p>
          <button className="btn btn-primary" type="button" onClick={onExit}>
            Back to the mat
          </button>
        </div>
      </Frame>
    )
  }

  const blanks = blankIndexes(word.word)
  const showSentence = !state.settings.sound || hint || activity === 'pick' || !!word.group
  const rate = slow ? 0.68 : 0.92

  function record(correct: boolean) {
    if (retry) return
    resultsRef.current = [...resultsRef.current, { id: word.id, pattern: word.pattern, correct }]
    setMarks(resultsRef.current.map((item) => item.correct))
  }

  function succeed(message: string) {
    if (phase !== 'ask') return
    record(true)
    setNote(message)
    setPhase('yes')
    playCorrect()
  }

  function miss() {
    if (phase !== 'ask') return
    record(false)
    setNote('Nice try. Here is the spelling.')
    setPhase('no')
    playAlmost()
  }

  function checkBuilt(letters: string) {
    if (letters.length < word.word.length) {
      setNote('Use every letter of the word.')
      return
    }
    if (sameWord(letters, word.word)) succeed(retry ? 'Locked in.' : "Yes! That's the one.")
    else miss()
  }

  function checkMissing() {
    if (filled.some((token) => !token)) {
      setNote('Fill every blank.')
      return
    }
    const chars = word.word.split('')
    blanks.forEach((spot, spotIndex) => {
      chars[spot] = filled[spotIndex]?.letter ?? ''
    })
    if (sameWord(chars.join(''), word.word)) succeed(retry ? 'Locked in.' : "Yes! That's the one.")
    else miss()
  }

  function finish(done: boolean) {
    if (closed.current) return
    closed.current = true
    onDone(finishSpelling(resultsRef.current, elapsed(), done))
  }

  function goNext() {
    if (index + 1 >= queue.length) finish(true)
    else setIndex(index + 1)
  }

  function tryAgain() {
    setRetry(true)
    setRetryUsed(true)
    setPhase('ask')
    setText('')
    setNote('')
    setPlaced([])
    setBank(makeBank(word, activity, index + 20))
    setFilled(blanks.map(() => null))
  }

  function leaveRound() {
    if (resultsRef.current.length === 0) {
      finishSpelling([], elapsed(), false)
      onExit()
      return
    }
    finish(false)
  }

  return (
    <Frame title={meta.title} onBack={() => setLeave(true)}>
      <div className="round" data-testid="round">
        <Pips total={queue.length} index={index} marks={marks} />
        {state.settings.timer ? <RoundTimer /> : null}
        <p className="tip">{meta.tip}</p>
        <div data-testid="activity" data-kind={activity}>
          <h2 className="instruction">{HELP[activity]}</h2>
          <p data-testid="prompt" className={showSentence ? 'prompt' : 'sr-only'}>
            {cloze(word.sentence, word.word)}
          </p>
          {!state.settings.sound ? <p className="hint-line">Sound is off, so the sentence is on screen.</p> : null}
          <div className="sound-row">
            <button className="btn btn-ghost" type="button" onClick={() => speak(activity === 'pick' || word.group ? `${word.word}. ${word.sentence}` : word.word, rate)}>
              Hear it
            </button>
            <button className="btn btn-ghost" type="button" aria-pressed={slow} onClick={() => setSlow((value) => !value)}>
              {slow ? 'Slower on' : 'Slower'}
            </button>
            {activity !== 'pick' && !word.group ? (
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setHint(true)
                  speak(word.sentence, rate)
                }}
              >
                Sentence
              </button>
            ) : null}
          </div>

          {phase === 'ask' && activity === 'type' ? (
            <>
              <p className="hint-line">{word.word.includes("'") ? 'It has an apostrophe.' : `${word.word.length} letters.`}</p>
              <input
                className="spell-input"
                data-testid="spell-input"
                value={text}
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                aria-label="Spelling"
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    if (sameWord(text, word.word)) succeed(retry ? 'Locked in.' : "Yes! That's the one.")
                    else miss()
                  }
                }}
              />
            </>
          ) : null}

          {phase === 'ask' && activity === 'pick' ? (
            <div className="choices">
              {choices.map((choice) => (
                <button
                  key={choice}
                  className="btn choice"
                  type="button"
                  data-testid="choice"
                  onClick={() => {
                    if (sameWord(choice, word.word)) succeed("Yes! That's the one.")
                    else miss()
                  }}
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : null}

          {phase === 'ask' && (activity === 'unscramble' || activity === 'tiles') ? (
            <>
              <div className="slot-line">
                {placed.length === 0 ? <span className="ghost">Tap letters below</span> : null}
                {placed.map((token) => (
                  <button key={token.id} className="tile" type="button" data-testid="placed-letter" onClick={() => {
                    setPlaced(placed.filter((item) => item.id !== token.id))
                    setBank([...bank, token])
                  }}>
                    {token.letter}
                  </button>
                ))}
              </div>
              <div className="bank">
                {bank.map((token) => (
                  <button key={token.id} className="tile" type="button" data-testid="bank-letter" onClick={() => {
                    setPlaced([...placed, token])
                    setBank(bank.filter((item) => item.id !== token.id))
                  }}>
                    {token.letter}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {phase === 'ask' && activity === 'missing' ? (
            <>
              <div className="missing-word">
                {word.word.split('').map((letter, letterIndex) => {
                  const spot = blanks.indexOf(letterIndex)
                  if (spot === -1) return <span key={letterIndex} className="known">{letter}</span>
                  const token = filled[spot]
                  return (
                    <button
                      key={letterIndex}
                      className="tile blank"
                      type="button"
                      data-testid="blank"
                      onClick={() => {
                        if (!token) return
                        const next = filled.slice()
                        next[spot] = null
                        setFilled(next)
                        setBank([...bank, token])
                      }}
                    >
                      {token?.letter ?? ''}
                    </button>
                  )
                })}
              </div>
              <div className="bank">
                {bank.map((token) => (
                  <button
                    key={token.id}
                    className="tile"
                    type="button"
                    data-testid="bank-letter"
                    onClick={() => {
                      const spot = filled.findIndex((item) => !item)
                      if (spot < 0) return
                      const next = filled.slice()
                      next[spot] = token
                      setFilled(next)
                      setBank(bank.filter((item) => item.id !== token.id))
                    }}
                  >
                    {token.letter}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {phase === 'yes' ? (
            <div className="feedback yes">
              <p className="note">{note}</p>
              <div className="poster" data-testid="answer-word">{word.word}</div>
            </div>
          ) : null}
          {phase === 'no' ? (
            <div className="feedback no">
              <p className="note">{note}</p>
              <div className="spell-out" data-testid="answer-word">
                {word.word.split('').map((letter, letterIndex) => (
                  <span key={`${letter}-${letterIndex}`}>{letter}</span>
                ))}
              </div>
              <p className="hint-line">We'll practice this one again soon.</p>
            </div>
          ) : null}
          {note && phase === 'ask' ? <p className="note">{note}</p> : null}
        </div>

        <div className="round-actions">
          {phase === 'ask' && activity === 'type' ? (
            <button
              className="btn btn-primary"
              type="button"
              data-testid="check"
              onClick={() => {
                if (sameWord(text, word.word)) succeed(retry ? 'Locked in.' : "Yes! That's the one.")
                else miss()
              }}
            >
              Check
            </button>
          ) : null}
          {phase === 'ask' && (activity === 'unscramble' || activity === 'tiles') ? (
            <button className="btn btn-primary" type="button" data-testid="check" onClick={() => checkBuilt(placed.map((token) => token.letter).join(''))}>
              Check
            </button>
          ) : null}
          {phase === 'ask' && activity === 'missing' ? (
            <button className="btn btn-primary" type="button" data-testid="check" onClick={checkMissing}>
              Check
            </button>
          ) : null}
          {phase === 'yes' ? (
            <button className="btn btn-primary" type="button" data-testid="next" onClick={goNext}>
              {index + 1 >= queue.length ? 'Finish' : 'Next'}
            </button>
          ) : null}
          {phase === 'no' ? (
            <>
              {!retryUsed ? (
                <button className="btn btn-primary" type="button" data-testid="try-again" onClick={tryAgain}>
                  Try it once
                </button>
              ) : null}
              <button className="btn btn-ghost" type="button" data-testid="next" onClick={goNext}>
                Next word
              </button>
            </>
          ) : null}
        </div>
      </div>
      {leave ? (
        <div className="modal-back">
          <div className="modal">
            <h2>{marks.length ? 'Save this practice?' : 'Leave this practice?'}</h2>
            <p>{marks.length ? 'Words you finished stay saved. No points lost.' : 'You can come back any time.'}</p>
            <button className="btn btn-primary" type="button" onClick={() => setLeave(false)}>
              Keep going
            </button>
            <button className="btn btn-ghost" type="button" data-testid="confirm-leave" onClick={leaveRound}>
              {marks.length ? 'Save and leave' : 'Leave'}
            </button>
          </div>
        </div>
      ) : null}
    </Frame>
  )
}

function makeBank(word: WordItem, activity: SpellActivity, index: number): Token[] {
  if (activity === 'unscramble' || activity === 'tiles') {
    const letters = word.word.split('')
    const extras = activity === 'tiles' ? extraLetters(word.word, 2) : []
    return shuffle([...letters, ...extras].map((letter, letterIndex) => ({ id: `${index}-${letterIndex}-${letter}`, letter })))
  }
  if (activity === 'missing') {
    const missing = blankIndexes(word.word).map((spot) => word.word[spot] ?? '')
    const extras = extraLetters(word.word, 2)
    return shuffle([...missing, ...extras].map((letter, letterIndex) => ({ id: `${index}-m-${letterIndex}-${letter}`, letter })))
  }
  return []
}

export function SpellingPick({ onPick, onBack }: { onPick: (listId: string) => void; onBack: () => void }) {
  const { state } = useApp()
  const lists = [
    { id: 'mix', title: 'Mix my words', tip: 'Best for a short round' },
    ...state.customLists.map((list) => ({ id: `custom:${list.id}`, title: list.name, tip: 'From your grown-up' })),
  ]
  const patterns = [
    'short',
    'silent-e',
    'ai-ay',
    'ee-ea',
    'oa-ow',
    'digraphs',
    'r-controlled',
    'doubling',
    'tion-sion',
    'homophones',
    'tricky',
    'cheer',
  ]
  return (
    <Frame title="Spelling" onBack={onBack}>
      <div className="picker">
        <button className="hero-card" type="button" data-testid="list-mix" onClick={() => onPick('mix')}>
          <strong>Mix my words</strong>
          <span>6 words. About four minutes.</span>
        </button>
        <div className="card-grid">
          {lists.slice(1).map((list) => (
            <button key={list.id} className="pick-card" type="button" data-testid={`list-${list.id}`} onClick={() => onPick(list.id)}>
              <strong>{list.title}</strong>
              <span>{list.tip}</span>
            </button>
          ))}
          {patterns.map((id) => {
            const meta = listMeta(id, state.customLists)
            return (
              <button key={id} className="pick-card" type="button" data-testid={`list-${id}`} onClick={() => onPick(id)}>
                <strong>{meta.title}</strong>
                <span>{meta.tip}</span>
              </button>
            )
          })}
        </div>
      </div>
    </Frame>
  )
}
