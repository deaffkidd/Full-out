import { Component, useState, type ReactNode } from 'react'
import { AppProvider, useApp } from './state.tsx'
import type { Route } from './screens/Home.tsx'
import { Home } from './screens/Home.tsx'
import { Onboarding } from './screens/Onboarding.tsx'
import { SpellingPick, SpellingRound } from './screens/Spelling.tsx'
import { WritingPick, WritingRound } from './screens/Writing.tsx'
import { Celebrate } from './screens/Celebrate.tsx'
import { Locker } from './screens/Locker.tsx'
import { Watch } from './screens/Watch.tsx'
import { BrainBreak } from './screens/Brain.tsx'
import { ParentDash, ParentGate } from './screens/Parent.tsx'
import { CraftRoom } from './screens/CraftRoom.tsx'
import { Gym } from './screens/Gym.tsx'
import { Season } from './screens/Season.tsx'

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <div className="app-shell">
          <Shell />
        </div>
      </AppProvider>
    </ErrorBoundary>
  )
}

function Shell() {
  const { state } = useApp()
  const [route, setRoute] = useState<Route>({ name: 'home' })
  if (!state.profile) return <Onboarding />
  if (route.name === 'spell-pick') return <SpellingPick onPick={(listId) => setRoute({ name: 'spell', listId })} onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'spell') {
    return (
      <SpellingRound
        listId={route.listId}
        onDone={(summary) => setRoute({ name: 'celebrate', summary })}
        onExit={() => setRoute({ name: 'home' })}
      />
    )
  }
  if (route.name === 'write-pick') return <WritingPick onPick={(mode) => setRoute({ name: 'write', mode })} onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'write') {
    return (
      <WritingRound
        mode={route.mode}
        onDone={(summary) => setRoute({ name: 'celebrate', summary })}
        onExit={() => setRoute({ name: 'home' })}
      />
    )
  }
  if (route.name === 'celebrate') {
    return (
      <Celebrate
        summary={route.summary}
        onHome={() => setRoute({ name: 'home' })}
        onWatch={() => setRoute({ name: 'watch' })}
        onBreak={() => setRoute({ name: 'brain' })}
        onSeason={() => setRoute({ name: 'season' })}
      />
    )
  }
  if (route.name === 'watch') return <Watch onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'season') {
    return (
      <Season
        onBack={() => setRoute({ name: 'home' })}
        onPractice={(kind) => setRoute(kind === 'spell' ? { name: 'spell', listId: 'cheer' } : { name: 'write', mode: 'fix' })}
      />
    )
  }
  if (route.name === 'locker') return <Locker section={route.section} onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'craft') return <CraftRoom onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'gym') return <Gym onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'brain') return <BrainBreak onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'gate') return <ParentGate onPass={() => setRoute({ name: 'parent' })} onBack={() => setRoute({ name: 'home' })} />
  if (route.name === 'parent') return <ParentDash onBack={() => setRoute({ name: 'home' })} />
  return <Home go={setRoute} />
}

type BoundaryProps = { children: ReactNode }
type BoundaryState = { error: boolean }

class ErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: false }

  static getDerivedStateFromError(): BoundaryState {
    return { error: true }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="crash">
          <h1>Let's get back on the mat.</h1>
          <p>Something glitched. Your progress is still saved on this iPad.</p>
          <button className="btn btn-primary" type="button" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
