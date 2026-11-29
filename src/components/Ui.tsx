import { useEffect, useState, type ReactNode } from 'react'
import { BADGES } from '../data/catalog.ts'
import { useApp } from '../state.tsx'

export function TopBar({ title, onBack }: { title?: string; onBack?: () => void }) {
  const { state, saveError, updateSettings } = useApp()
  const ready = !!state.profile
  return (
    <header className="topbar">
      {onBack ? (
        <button className="icon-btn" type="button" onClick={onBack} aria-label="Back" data-testid="back">
          <Arrow />
        </button>
      ) : (
        <div className="brand">FULL OUT</div>
      )}
      {title ? <h1 className="top-title">{title}</h1> : <span className="spacer" />}
      <span className="spacer" />
      {ready ? (
        <span className="pill" data-testid="counts">
          {state.counts} counts
        </span>
      ) : null}
      {ready && state.streak.count > 0 ? <span className="pill">{state.streak.count}-day</span> : null}
      <button
        className="icon-btn"
        type="button"
        aria-pressed={state.settings.sound}
        aria-label={state.settings.sound ? 'Sound on' : 'Sound off'}
        data-testid="toggle-sound"
        onClick={() => updateSettings({ sound: !state.settings.sound })}
      >
        <Speaker on={state.settings.sound} />
      </button>
      <button
        className="icon-btn"
        type="button"
        aria-pressed={state.settings.timer}
        aria-label={state.settings.timer ? 'Timer on' : 'Timer off'}
        data-testid="toggle-timer"
        onClick={() => updateSettings({ timer: !state.settings.timer })}
      >
        <Clock />
      </button>
      <button
        className="icon-btn font-btn"
        type="button"
        aria-pressed={state.settings.dyslexia}
        aria-label={state.settings.dyslexia ? 'Large clear text on' : 'Large clear text off'}
        data-testid="toggle-font"
        onClick={() => updateSettings({ dyslexia: !state.settings.dyslexia })}
      >
        Ag
      </button>
      {saveError ? <p className="save-error">Progress could not be saved on this device.</p> : null}
    </header>
  )
}

export function Frame({ title, onBack, children }: { title?: string; onBack?: () => void; children: ReactNode }) {
  return (
    <>
      <TopBar title={title} onBack={onBack} />
      <div className="app-body">{children}</div>
    </>
  )
}

export function RoundTimer() {
  const [left, setLeft] = useState(240)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setLeft((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className={left === 0 ? 'timer done' : 'timer'}>
      <div className="timer-fill" style={{ transform: `scaleX(${left / 240})` }} />
      <span>{left === 0 ? 'Time to finish this word or take a break' : 'Round timer'}</span>
    </div>
  )
}

export function Pips({ total, index, marks }: { total: number; index: number; marks: boolean[] }) {
  return (
    <div className="pips" aria-label={`${index + 1} of ${total}`}>
      {Array.from({ length: total }, (_, item) => (
        <i key={item} className={item < index ? (marks[item] ? 'good' : 'almost') : item === index ? 'now' : ''} />
      ))}
      <span>
        {Math.min(index + 1, total)} of {total}
      </span>
    </div>
  )
}

export function Confetti({ show }: { show: boolean }) {
  if (!show) return null
  const colors = ['#D31266', '#FFC24D', '#2457D6', '#0F8F86', '#FFFFFF']
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 26 }, (_, index) => (
        <i
          key={index}
          style={{
            left: `${(index * 37) % 100}%`,
            animationDelay: `${(index % 7) * 0.05}s`,
            background: colors[index % colors.length],
          }}
        />
      ))}
    </div>
  )
}

export function Meter({ have, need }: { have: number; need: number }) {
  const pct = Math.max(0, Math.min(100, Math.round((have / Math.max(1, need)) * 100)))
  return (
    <div className="meter" aria-label={`${have} of ${need} counts`}>
      <span style={{ width: `${pct}%` }} />
    </div>
  )
}

export function badgeName(id: string): string {
  return BADGES.find((badge) => badge.id === id)?.name ?? id
}

export function useElapsed(): () => number {
  const [clock] = useState(() => ({ start: Date.now(), extra: 0 }))
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        clock.extra += Date.now() - clock.start
      } else {
        clock.start = Date.now()
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [clock])
  return () => clock.extra + (document.hidden ? 0 : Date.now() - clock.start)
}

function Arrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5 L8 12 L15 19" fill="none" stroke="#241B3A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Speaker({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10 H8 L13 6 V18 L8 14 H4 Z" fill="#241B3A" />
      {on ? <path d="M16 9 Q19 12 16 15" fill="none" stroke="#241B3A" strokeWidth="2" strokeLinecap="round" /> : <path d="M16 9 L21 15 M21 9 L16 15" stroke="#241B3A" strokeWidth="2" />}
    </svg>
  )
}

function Clock() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="7" fill="none" stroke="#241B3A" strokeWidth="2.4" />
      <path d="M12 8 V12 L15 14" fill="none" stroke="#241B3A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}
