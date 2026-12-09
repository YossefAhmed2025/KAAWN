import { Component, type ReactNode } from 'react'

interface Props { fallback: ReactNode; onError?: (error: Error) => void; children: ReactNode }
interface State { hasError: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }
  static getDerivedStateFromError(): State { return { hasError: true } }
  componentDidCatch(error: Error) { this.props.onError?.(error) }
  render() { return this.state.hasError ? this.props.fallback : this.props.children }
}
