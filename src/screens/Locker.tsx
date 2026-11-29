import { useState } from 'react'
import { AVATARS, BADGES, ITEMS, SECTIONS, getItem } from '../data/catalog.ts'
import { useApp } from '../state.tsx'
import type { Item, SectionId } from '../types.ts'
import { Mascot } from '../components/Mascot.tsx'
import { Stage, featuredPose } from '../components/Stage.tsx'
import { Frame } from '../components/Ui.tsx'

export function Locker({ section, onBack }: { section?: SectionId; onBack: () => void }) {
  const { state, buy, equip, place, updateProfile } = useApp()
  const [tab, setTab] = useState<'routine' | 'looks' | 'badges'>('routine')
  const [slot, setSlot] = useState<SectionId>(section ?? 'chant')
  const [note, setNote] = useState('')
  const feature = featuredPose(state.routine)
  const skills = ITEMS.filter((item) => item.kind === 'skill')

  function takeSkill(item: Item) {
    if (!state.owned.includes(item.id)) {
      if (state.counts < item.cost) {
        setNote(`${item.name} needs ${item.cost} counts. You have ${state.counts}.`)
        return
      }
      buy(item.id)
      setNote(`${item.name} is yours.`)
      return
    }
    place(slot, item.id)
    setNote(`${item.name} is in ${SECTIONS.find((part) => part.id === slot)?.label ?? 'the routine'}.`)
  }

  function takeLook(item: Item) {
    if (state.owned.includes(item.id)) {
      equip(item.id)
      setNote(`${item.name} is on.`)
      return
    }
    if (state.counts < item.cost) {
      setNote(`${item.name} needs ${item.cost} counts.`)
      return
    }
    buy(item.id)
    setNote(`${item.name} is on.`)
  }

  return (
    <Frame title="Locker" onBack={onBack}>
      <div className="locker" data-testid="locker">
        <Stage compact pose={feature.pose} label={feature.label} sub={state.profile?.squad} />
        <div className="tabs">
          {(['routine', 'looks', 'badges'] as const).map((name) => (
            <button key={name} className={tab === name ? 'chip on' : 'chip'} type="button" onClick={() => setTab(name)}>
              {name === 'routine' ? 'Routine' : name === 'looks' ? 'Looks' : 'Badges'}
            </button>
          ))}
        </div>
        {note ? <p className="note">{note}</p> : null}
        {tab === 'routine' ? (
          <>
            <div className="name-row">
              <label className="field">
                Routine name
                <input value={state.routineName} maxLength={24} onChange={(event) => updateProfile({ routineName: event.target.value })} />
              </label>
              <label className="field">
                Squad name
                <input value={state.profile?.squad ?? ''} maxLength={28} onChange={(event) => updateProfile({ squad: event.target.value })} />
              </label>
            </div>
            <p className="tip">Tap a part, then tap a move you own.</p>
            <div className="slots">
              {SECTIONS.map((part) => {
                const skill = getItem(state.routine[part.id])
                return (
                  <button key={part.id} className={slot === part.id ? 'slot selected' : skill ? 'slot' : 'slot open'} type="button" onClick={() => setSlot(part.id)}>
                    <small>{part.label}</small>
                    <strong>{skill?.name ?? 'Open'}</strong>
                  </button>
                )
              })}
            </div>
            <p className="safety">Hit poses are for the app. Practice real stunts only with your coach.</p>
            <div className="card-grid">
              {skills.map((item) => {
                const owned = state.owned.includes(item.id)
                const placed = state.routine[slot] === item.id
                return (
                  <button key={item.id} className={placed ? 'pick-card selected' : 'pick-card'} type="button" onClick={() => takeSkill(item)}>
                    <strong>{item.name}</strong>
                    <span>{owned ? item.blurb : `${item.cost} counts`}</span>
                  </button>
                )
              })}
            </div>
          </>
        ) : null}
        {tab === 'looks' ? (
          <>
            <div className="avatar-row">
              {AVATARS.map((avatar) => (
                <button key={avatar.id} className={state.equipped.avatar === avatar.id ? 'avatar-btn on' : 'avatar-btn'} type="button" onClick={() => updateProfile({ avatar: avatar.id })}>
                  <Mascot avatar={avatar.id} uniform={getItem(state.equipped.uniform)?.color ?? '#D31266'} accent={getItem(state.equipped.uniform)?.accent ?? '#FFD6E8'} pom={getItem(state.equipped.pom)?.color ?? '#D31266'} pomAccent={getItem(state.equipped.pom)?.accent ?? '#F48CB6'} bow={getItem(state.equipped.bow)?.color ?? '#FFC24D'} size={78} />
                  <span>{avatar.label}</span>
                </button>
              ))}
            </div>
            {(['uniform', 'bow', 'pom', 'mat', 'sign'] as const).map((kind) => (
              <section key={kind}>
                <h3 className="group-title">{kind === 'uniform' ? 'Uniforms' : kind === 'bow' ? 'Bows' : kind === 'pom' ? 'Poms' : kind === 'mat' ? 'Floors' : 'Signs'}</h3>
                <div className="card-grid">
                  {ITEMS.filter((item) => item.kind === kind).map((item) => {
                    const owned = state.owned.includes(item.id)
                    const on = state.equipped[kind] === item.id
                    return (
                      <button key={item.id} className={on ? 'pick-card selected' : 'pick-card'} type="button" onClick={() => takeLook(item)}>
                        <strong>{item.name}</strong>
                        <span>{owned ? (on ? 'Wearing' : 'Tap to wear') : `${item.cost} counts`}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
          </>
        ) : null}
        {tab === 'badges' ? (
          <div className="card-grid">
            {BADGES.map((badge) => {
              const earned = state.badges.includes(badge.id)
              return (
                <div key={badge.id} className={earned ? 'pick-card selected' : 'pick-card locked'}>
                  <strong>{badge.name}</strong>
                  <span>{earned ? 'Earned' : badge.how}</span>
                </div>
              )
            })}
          </div>
        ) : null}
      </div>
    </Frame>
  )
}
