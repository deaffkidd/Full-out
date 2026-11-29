import { useState } from 'react'
import { AVATARS, DIVISIONS } from '../data/catalog.ts'
import { useApp } from '../state.tsx'
import type { AvatarId, Division } from '../types.ts'
import { Mascot } from '../components/Mascot.tsx'
import { Frame } from '../components/Ui.tsx'

export function Onboarding() {
  const { onboard } = useApp()
  const [name, setName] = useState('')
  const [gym, setGym] = useState('')
  const [team, setTeam] = useState('')
  const [division, setDivision] = useState<Division>('Youth')
  const [avatar, setAvatar] = useState<AvatarId>('pony')
  const ready = name.trim().length > 0 && gym.trim().length > 0 && team.trim().length > 0
  return (
    <Frame>
      <div className="onboard" data-testid="team-setup">
        <p className="kicker">All-star cheer</p>
        <h2 className="instruction">Build your team.</h2>
        <p className="prompt">Name the gym and the team. Practice rounds unlock skills. Real stunts are learned with a coach.</p>
        <label className="field">
          Your name
          <input data-testid="name-input" value={name} maxLength={16} autoCapitalize="words" onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="field">
          Gym
          <input data-testid="gym-input" value={gym} maxLength={28} autoCapitalize="words" onChange={(event) => setGym(event.target.value)} />
        </label>
        <label className="field">
          Team
          <input data-testid="team-input" value={team} maxLength={28} autoCapitalize="words" onChange={(event) => setTeam(event.target.value)} />
        </label>
        <div className="division-row" role="group" aria-label="Age division">
          {DIVISIONS.map((item) => (
            <button key={item} className={division === item ? 'chip on' : 'chip'} type="button" data-testid={`division-${item.toLowerCase()}`} onClick={() => setDivision(item)}>
              {item}
            </button>
          ))}
        </div>
        <p className="hint-line">Level 1 to start. Level up to 7 with practice points. Mini, Youth, Junior, Senior, and Open are age divisions.</p>
        <div className="avatar-row">
          {AVATARS.map((item) => (
            <button
              key={item.id}
              className={avatar === item.id ? 'avatar-btn on' : 'avatar-btn'}
              type="button"
              data-testid={`avatar-${item.id}`}
              onClick={() => setAvatar(item.id)}
            >
              <Mascot avatar={item.id} uniform="#D31266" accent="#FFD6E8" pom="#D31266" pomAccent="#FFC24D" bow="#FFC24D" size={86} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <button className="btn btn-primary btn-xl" type="button" data-testid="begin" disabled={!ready} onClick={() => onboard(name, avatar, { gym, team, division })}>
          Step onto the floor
        </button>
      </div>
    </Frame>
  )
}
