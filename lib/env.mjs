export function getSiteOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '')
  const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim()
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000'
  return `${proto}://${host}`
}

export function getJwtSecret() {
  const s = process.env.AUTH_JWT_SECRET
  if (s && s.length >= 16) return s
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_JWT_SECRET_REQUIRED')
  }
  return 'dev-only-change-in-production-32chars!!'
}

export function isWechatOAuthReady() {
  const id = process.env.WECHAT_APP_ID
  const secret = process.env.WECHAT_APP_SECRET
  return !!(id && secret && !id.includes('your_') && !secret.includes('your_'))
}

export function isQqOAuthReady() {
  const id = process.env.QQ_APP_ID
  const key = process.env.QQ_APP_KEY
  return !!(id && key && !id.includes('your_') && !key.includes('your_'))
}

export function isAiProxyReady() {
  const provider = (process.env.AI_PROVIDER || process.env.VITE_AI_PROVIDER || 'deepseek').toLowerCase()
  if (provider === 'gemini') {
    const k = process.env.GEMINI_API_KEY
    return !!(k && !k.includes('your_'))
  }
  const k = process.env.DEEPSEEK_API_KEY
  return !!(k && !k.includes('your_'))
}
