import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import './index.css'

if (typeof document !== 'undefined') {
  document.documentElement.classList.add('ink-gsap')
}

// 高德 JS SDK 在网络中断时常以 reject(null) 结束内部 Promise，会刷屏控制台；仅屏蔽「reason 为空」的未处理拒绝。
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason == null) event.preventDefault()
  })
}

const code = import.meta.env.VITE_AMAP_SECURITY_CODE
if (typeof window !== 'undefined' && code && !code.includes('your_')) {
  window._AMapSecurityConfig = {
    securityJsCode: code,
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
