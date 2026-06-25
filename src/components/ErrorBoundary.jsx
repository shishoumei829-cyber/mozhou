import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('App error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            background: '#fdf9f9',
            color: '#1a1517',
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontSize: 18, marginBottom: 8, color: '#A87078' }}>页面出错了</h1>
          <p style={{ fontSize: 13, color: '#9e8a8e', maxWidth: 320, marginBottom: 20 }}>
            应用遇到一个意外错误。请尝试刷新页面。
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '12px 24px',
              borderRadius: 14,
              border: 'none',
              background: '#1c1c1e',
              color: '#fff',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            刷新页面
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
