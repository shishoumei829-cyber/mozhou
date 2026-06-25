export function readRequestBody(req) {
  return new Promise((resolve) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      resolve({})
      return
    }
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => {
      if (!raw) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch {
        resolve({})
      }
    })
  })
}

export function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

export function redirect(res, url) {
  res.statusCode = 302
  res.setHeader('Location', url)
  res.end()
}

export function parseCookies(req) {
  const out = {}
  const header = req.headers.cookie || ''
  for (const part of header.split(';')) {
    const [k, ...rest] = part.trim().split('=')
    if (!k) continue
    out[k] = decodeURIComponent(rest.join('='))
  }
  return out
}

export function appendCookie(res, name, value, options = {}) {
  const {
    maxAge,
    httpOnly = true,
    sameSite = 'Lax',
    path = '/',
    secure = false,
  } = options
  const bits = [`${name}=${encodeURIComponent(value)}`, `Path=${path}`, `SameSite=${sameSite}`]
  if (httpOnly) bits.push('HttpOnly')
  if (secure) bits.push('Secure')
  if (maxAge != null) bits.push(`Max-Age=${maxAge}`)
  const prev = res.getHeader('Set-Cookie')
  const next = Array.isArray(prev) ? [...prev, bits.join('; ')] : prev ? [prev, bits.join('; ')] : [bits.join('; ')]
  res.setHeader('Set-Cookie', next)
}

export function clearCookie(res, name) {
  appendCookie(res, name, '', { maxAge: 0, httpOnly: true })
}
