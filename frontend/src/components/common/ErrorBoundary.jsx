import { Component } from 'react'
export default class ErrorBoundary extends Component {
  state = {
    hasError: false,
  }
  static getDerivedStateFromError() {
    return {
      hasError: true,
    }
  }
  componentDidCatch(error) {
    this.props.onError?.(error)
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}
