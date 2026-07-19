import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { failed: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FretForward recovered from an unexpected error', error, info)
  }

  render() {
    if (this.state.failed) {
      return <main className="error-boundary"><div><span>FRETFORWARD</span><h1>Let’s reset that measure.</h1><p>An unexpected browser error interrupted this screen. Your saved progress is still on this device.</p><button onClick={() => window.location.reload()}>Reload FretForward</button></div></main>
    }
    return this.props.children
  }
}
