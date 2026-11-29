import { useState } from 'react'
import { AVATARS } from '../data/catalog.ts'
import { useApp } from '../state.tsx'
import type { AvatarId } from '../types.ts'
import { Mascot } from '../components/Mascot.tsx'
import { Frame } from '../components/Ui.tsx'

export function Onboarding() {
  const { onboard } = useApp()
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState<AvatarId>('pony')
  const ready = name.trim().length > 0
  return (
    <Frame>
      <div className="onboard">
        <p className="kicker">Competition cheer</p>
        <h2 className="instruction">Build your routine.</h2>
        <p className="prompt">Short spelling and writing rounds unlock moves, jumps, and looks. Then you watch the whole 8-count.</p>
        <label className="field">
          Your name
          <input data-testid="name-input" value={name} maxLength={16} autoCapitalize="words" onChange={(event) => setName(event.target.value)} />
        </label>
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
        <button className="btn btn-primary btn-xl" type="button" data-testid="begin" disabled={!ready} onClick={() => onboard(name, avatar)}>
          Step onto the mat
        </button>
      </div>
    </Frame>
  )
}
