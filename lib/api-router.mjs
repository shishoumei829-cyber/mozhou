import crypto from 'crypto'
import { getSiteOrigin, isWechatOAuthReady, isQqOAuthReady, isAiProxyReady } from './env.mjs'
import {
  readRequestBody,
  sendJson,
  redirect,
  parseCookies,
  appendCookie,
  clearCookie,
} from './http.mjs'
import {
  createSessionToken,
  getUserFromRequest,
  setSessionCookie,
  clearSessionCookie,
  publicUser,
} from './session.mjs'
import { buildWechatAuthorizeUrl, exchangeWechatCode } from './oauth-wechat.mjs'
import { buildQqAuthorizeUrl, exchangeQqCode } from './oauth-qq.mjs'
import { runAiChat } from './ai-chat.mjs'

const OAUTH_STATE_COOKIE = 'tw_oauth_state'

function randomState() {
  return crypto.randomBytes(16).toString('hex')
}

function authRedirectBase(req) {
  return `${getSiteOrigin(req)}/api/auth`
}

function appHome(req, query = '') {
  return `${getSiteOrigin(req)}/${query}`
}

function setOAuthState(res, req, provider, state) {
  const secure = (req.headers['x-forwarded-proto'] || '').includes('https')
  appendCookie(res, OAUTH_STATE_COOKIE, `${provider}:${state}`, {
    maxAge: 600,
    httpOnly: true,
    secure,
    sameSite: 'Lax',
  })
}

function readOAuthState(req) {
  const raw = parseCookies(req)[OAUTH_STATE_COOKIE]
  if (!raw) return null
  const idx = raw.indexOf(':')
  if (idx < 0) return null
  return { provider: raw.slice(0, idx), state: raw.slice(idx + 1) }
}

function clearOAuthState(res) {
  clearCookie(res, OAUTH_STATE_COOKIE)
}

async function finishLogin(req, res, user) {
  const token = await createSessionToken(user)
  setSessionCookie(res, token, req)
  redirect(res, appHome(req, '?auth=success'))
}

export async function routeApi(req, res, pathname, method) {
  try {
    if (pathname === '/api/health' && method === 'GET') {
      sendJson(res, 200, { ok: true, version: process.env.npm_package_version || '1.0.0' })
      return
    }

    if (pathname === '/api/auth/config' && method === 'GET') {
      sendJson(res, 200, {
        wechat: isWechatOAuthReady(),
        qq: isQqOAuthReady(),
        guest: true,
        aiProxy: isAiProxyReady(),
        jwtConfigured: !!process.env.AUTH_JWT_SECRET,
      })
      return
    }

    if (pathname === '/api/auth/session' && method === 'GET') {
      const user = await getUserFromRequest(req)
      sendJson(res, 200, { user: publicUser(user) })
      return
    }

    if (pathname === '/api/auth/guest' && method === 'POST') {
      const guestId = `guest_${crypto.randomUUID()}`
      const user = {
        sub: guestId,
        provider: 'guest',
        displayName: '游客',
        avatarUrl: null,
      }
      const token = await createSessionToken(user)
      setSessionCookie(res, token, req)
      sendJson(res, 200, { user: publicUser(user) })
      return
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      clearSessionCookie(res)
      sendJson(res, 200, { ok: true })
      return
    }

    if (pathname === '/api/auth/delete-account' && method === 'POST') {
      clearSessionCookie(res)
      sendJson(res, 200, { ok: true, message: 'SESSION_CLEARED' })
      return
    }

    if (pathname === '/api/auth/wechat/authorize' && method === 'GET') {
      if (!isWechatOAuthReady()) {
        sendJson(res, 503, { error: 'WECHAT_NOT_CONFIGURED' })
        return
      }
      const state = randomState()
      setOAuthState(res, req, 'wechat', state)
      const redirectUri = `${authRedirectBase(req)}/wechat/callback`
      const url = buildWechatAuthorizeUrl({
        appId: process.env.WECHAT_APP_ID,
        redirectUri,
        state,
      })
      redirect(res, url)
      return
    }

    if (pathname === '/api/auth/wechat/callback' && method === 'GET') {
      const url = new URL(req.url, getSiteOrigin(req))
      const code = url.searchParams.get('code')
      const state = url.searchParams.get('state')
      const saved = readOAuthState(req)
      clearOAuthState(res)
      if (!code || !state || !saved || saved.provider !== 'wechat' || saved.state !== state) {
        redirect(res, appHome(req, '?auth_error=state'))
        return
      }
      try {
        const user = await exchangeWechatCode({
          appId: process.env.WECHAT_APP_ID,
          appSecret: process.env.WECHAT_APP_SECRET,
          code,
        })
        await finishLogin(req, res, user)
      } catch (e) {
        redirect(res, appHome(req, `?auth_error=${encodeURIComponent(e.message || 'wechat')}`))
      }
      return
    }

    if (pathname === '/api/auth/qq/authorize' && method === 'GET') {
      if (!isQqOAuthReady()) {
        sendJson(res, 503, { error: 'QQ_NOT_CONFIGURED' })
        return
      }
      const state = randomState()
      setOAuthState(res, req, 'qq', state)
      const redirectUri = `${authRedirectBase(req)}/qq/callback`
      const url = buildQqAuthorizeUrl({
        appId: process.env.QQ_APP_ID,
        redirectUri,
        state,
      })
      redirect(res, url)
      return
    }

    if (pathname === '/api/auth/qq/callback' && method === 'GET') {
      const url = new URL(req.url, getSiteOrigin(req))
      const code = url.searchParams.get('code')
      const state = url.searchParams.get('state')
      const saved = readOAuthState(req)
      clearOAuthState(res)
      if (!code || !state || !saved || saved.provider !== 'qq' || saved.state !== state) {
        redirect(res, appHome(req, '?auth_error=state'))
        return
      }
      try {
        const redirectUri = `${authRedirectBase(req)}/qq/callback`
        const user = await exchangeQqCode({
          appId: process.env.QQ_APP_ID,
          appKey: process.env.QQ_APP_KEY,
          redirectUri,
          code,
        })
        await finishLogin(req, res, user)
      } catch (e) {
        redirect(res, appHome(req, `?auth_error=${encodeURIComponent(e.message || 'qq')}`))
      }
      return
    }

    if (pathname === '/api/chat' && method === 'POST') {
      const body = await readRequestBody(req)
      const content = await runAiChat(body)
      sendJson(res, 200, { content })
      return
    }

    sendJson(res, 404, { error: 'NOT_FOUND' })
  } catch (e) {
    const msg = e?.message || 'SERVER_ERROR'
    if (msg === 'AUTH_JWT_SECRET_REQUIRED') {
      sendJson(res, 503, { error: msg })
      return
    }
    if (msg.startsWith('NO_') || msg === 'MESSAGES_REQUIRED') {
      sendJson(res, 503, { error: msg })
      return
    }
    console.error('[api]', pathname, e)
    sendJson(res, 500, { error: 'SERVER_ERROR' })
  }
}
