import * as jose from 'jose'
import { getJwtSecret } from './env.mjs'
import { appendCookie, clearCookie, parseCookies } from './http.mjs'

export const SESSION_COOKIE = 'tw_session'
const SESSION_DAYS = 30

export async function createSessionToken(user) {
  const secret = new TextEncoder().encode(getJwtSecret())
  return new jose.SignJWT({
    sub: user.sub,
    provider: user.provider,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl || null,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret)
}

export async function verifySessionToken(token) {
  if (!token) return null
  try {
    const secret = new TextEncoder().encode(getJwtSecret())
    const { payload } = await jose.jwtVerify(token, secret)
    return {
      sub: payload.sub,
      provider: payload.provider,
      displayName: payload.displayName,
      avatarUrl: payload.avatarUrl || null,
    }
  } catch {
    return null
  }
}

export async function getUserFromRequest(req) {
  const cookies = parseCookies(req)
  return verifySessionToken(cookies[SESSION_COOKIE])
}

export function setSessionCookie(res, token, req) {
  const secure = (req.headers['x-forwarded-proto'] || '').includes('https')
  appendCookie(res, SESSION_COOKIE, token, {
    maxAge: SESSION_DAYS * 86400,
    httpOnly: true,
    secure,
    sameSite: 'Lax',
  })
}

export function clearSessionCookie(res) {
  clearCookie(res, SESSION_COOKIE)
}

export function publicUser(user) {
  if (!user) return null
  return {
    id: user.sub,
    provider: user.provider,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
  }
}
