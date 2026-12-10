import { Component } from "react"

class AppErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // Keep diagnostics out of the user interface while retaining browser diagnostics.
    console.error("Application rendering error", error, errorInfo)
  }

  handleRecover = () => {
    this.setState({ hasError: false })
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-50 px-6 py-16 text-center">
        <div className="max-w-lg rounded-3xl border border-neutral-200 bg-white p-8 shadow-premium">
          <p className="section-badge">Temporary interruption</p>
          <h1 className="mt-5 text-3xl font-bold text-primary">This page could not be displayed</h1>
          <p className="mt-4 leading-relaxed text-neutral-600">
            Something unexpected happened while loading this page. Reload to try again.
          </p>
          <button type="button" onClick={this.handleRecover} className="btn-primary mt-7">
            Reload page
          </button>
        </div>
      </main>
    )
  }
}

export default AppErrorBoundary
