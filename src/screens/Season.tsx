import { EVENTS, nextEvent, placeLabel } from '../data/season.ts'
import { useApp } from '../state.tsx'
import { Frame } from '../components/Ui.tsx'

export function Season({
  onPractice,
  onBack,
}: {
  onPractice: (kind: 'spell' | 'write') => void
  onBack: () => void
}) {
  const { state, enterMeet } = useApp()
  const upcoming = nextEvent(state)
  const pending = EVENTS.find((event) => event.id === state.season.pending)

  return (
    <Frame title="Season" onBack={onBack}>
      <div className="season" data-testid="season-path">
        <p className="coach-line">
          {state.team.gym} {state.profile?.squad} · Level {state.team.level} {state.team.division}
        </p>
        <p className="hint-line">A season of regionals, then a bid, then The Summit. No harsh misses.</p>
        {pending ? (
          <section className="meet-day" data-testid="meet-day">
            <h2>Competition day</h2>
            <p className="prompt">{pending.name}</p>
            <p>A short round, then the routine is scored. Building, tumbling, overall, and how you hit today.</p>
            <button className="btn btn-primary btn-xl" type="button" data-testid="meet-spelling" onClick={() => onPractice('spell')}>
              Spelling round
            </button>
            <button className="btn btn-gold btn-xl" type="button" data-testid="meet-writing" onClick={() => onPractice('write')}>
              Writing round
            </button>
          </section>
        ) : null}
        <ol className="path">
          {EVENTS.map((event, index) => {
            const result = state.season.results.find((item) => item.eventId === event.id)
            const locked = event.id === 'summit' && !state.season.bid && !result
            const current = !result && !pending && upcoming?.id === event.id
            return (
              <li key={event.id} className={result ? 'stop done' : current ? 'stop now' : 'stop'}>
                <span className="stop-index">{index + 1}</span>
                <div>
                  <strong>{event.name}</strong>
                  <small>{event.kind}</small>
                  {result ? (
                    <em>
                      {placeLabel(result.place)} · {result.score}
                    </em>
                  ) : null}
                </div>
                {current && !locked ? (
                  <button className="btn btn-primary" type="button" data-testid={`enter-${event.id}`} onClick={() => enterMeet(event.id)}>
                    Enter
                  </button>
                ) : null}
                {locked ? <small>Needs a bid</small> : null}
              </li>
            )
          })}
        </ol>
        <section className="trophy-wall" data-testid="trophy-wall">
          <h2>Trophy wall</h2>
          <div className="card-grid">
            {state.season.results.map((result) => (
              <article key={result.eventId} className="banner">
                <strong>{result.banner}</strong>
              </article>
            ))}
            {state.season.jacket ? (
              <article className="banner jacket">
                <strong>Summit jacket</strong>
                <span>Bid earned</span>
              </article>
            ) : null}
            {state.season.summit ? (
              <article className="banner trophy">
                <strong>Summit trophy</strong>
                <span>You competed at The Summit</span>
              </article>
            ) : null}
            {state.season.results.length === 0 && !state.season.jacket ? <p className="note">Banners, a jacket, and The Summit show up here.</p> : null}
          </div>
        </section>
      </div>
    </Frame>
  )
}
