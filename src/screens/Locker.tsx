import { useState } from 'react'
import { AVATARS, BADGES, DIVISIONS, ITEMS, SECTIONS, getItem, levelUpCost } from '../data/catalog.ts'
import { useApp } from '../state.tsx'
import type { Item, SectionId } from '../types.ts'
import { Mascot } from '../components/Mascot.tsx'
import { Stage, featuredPose } from '../components/Stage.tsx'
import { Frame } from '../components/Ui.tsx'

export function Locker({ section, onBack }: { section?: SectionId; onBack: () => void }) {
  const { state, buy, equip, place, updateProfile, updateTeam, levelUp } = useApp()
  const [tab, setTab] = useState<'routine' | 'looks' | 'badges'>('routine')
  const [slot, setSlot] = useState<SectionId>(section ?? 'stunts')
  const [note, setNote] = useState('')
  const feature = featuredPose(state.routine)
  const skills = ITEMS.filter((item) => item.kind === 'skill')

  function takeSkill(item: Item) {
    const need = item.minLevel ?? 1
    if (need > state.team.level) {
      setNote(`${item.name} needs Level ${need}. Your team is Level ${state.team.level}.`)
      return
    }
    const section = item.section ?? slot
    if (!state.owned.includes(item.id)) {
      if (state.counts < item.cost) {
        setNote(`${item.name} needs ${item.cost} points. You have ${state.counts}.`)
        return
      }
      buy(item.id)
      setNote(`${item.name} is in the routine.`)
      return
    }
    place(section, item.id)
    setNote(`${item.name} is in ${SECTIONS.find((part) => part.id === section)?.label ?? 'the routine'}.`)
  }

  function takeLook(item: Item) {
    if (state.owned.includes(item.id)) {
      equip(item.id)
      setNote(`${item.name} is on.`)
      return
    }
    if (state.counts < item.cost) {
      setNote(`${item.name} needs ${item.cost} points.`)
      return
    }
    buy(item.id)
    setNote(`${item.name} is on.`)
  }

  return (
    <Frame title="Skills" onBack={onBack}>
      <div className="locker" data-testid="locker">
        <Stage compact pose={feature.pose} formation={feature.formation} label={feature.label} sub={`${state.team.gym} · Level ${state.team.level}`} />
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
                Gym
                <input value={state.team.gym} maxLength={28} onChange={(event) => updateTeam({ gym: event.target.value })} />
              </label>
              <label className="field">
                Team
                <input value={state.profile?.squad ?? ''} maxLength={28} onChange={(event) => updateTeam({ team: event.target.value })} />
              </label>
            </div>
            <div className="division-row">
              {DIVISIONS.map((item) => (
                <button key={item} className={state.team.division === item ? 'chip on' : 'chip'} type="button" onClick={() => updateTeam({ division: item })}>
                  {item}
                </button>
              ))}
            </div>
            {state.team.level < 7 ? (
              <button className="btn btn-gold" type="button" data-testid="level-up" disabled={state.counts < levelUpCost(state.team.level)} onClick={() => levelUp()}>
                Level up to {state.team.level + 1} · {levelUpCost(state.team.level)} points
              </button>
            ) : (
              <p className="note">Level 7. The top of all-star.</p>
            )}
            <p className="tip">Tap a section, then unlock a level-legal skill. Colors live in the Craft Room.</p>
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
            <p className="safety">Pictures only. Real skills are learned with a coach.</p>
            <div className="card-grid">
              {skills.filter((item) => item.section === slot).map((item) => {
                const owned = state.owned.includes(item.id)
                const placed = state.routine[slot] === item.id
                const locked = (item.minLevel ?? 1) > state.team.level
                return (
                  <button key={item.id} className={placed ? 'pick-card selected' : locked ? 'pick-card locked' : 'pick-card'} type="button" data-testid={`skill-${item.id}`} onClick={() => takeSkill(item)}>
                    <strong>{item.name}</strong>
                    <span>{locked ? `Level ${item.minLevel}` : owned ? (placed ? 'In the routine' : 'Tap to use') : item.cost === 0 ? 'Unlock' : `${item.cost} points`}</span>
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
                        <span>{owned ? (on ? 'Wearing' : 'Tap to wear') : `${item.cost} points`}</span>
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
