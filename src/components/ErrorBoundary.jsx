// Concept: class component props handling. Props are read through this.props, with
// defaults from static defaultProps. Error boundaries still require a class in React,
// because getDerivedStateFromError and componentDidCatch have no hook equivalent.
import { Component } from 'react'
import ErrorFallback from './ErrorFallback.jsx'

export default class ErrorBoundary extends Component {
  static defaultProps = {
    fallback: <ErrorFallback />,
    onError: (error, info) => console.error('RunBoard crashed:', error, info.componentStack),
  }

  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    this.props.onError(error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}
