import { loadEnv } from 'vite'
import { routeApi } from './lib/api-router.mjs'

/**
 * 开发环境挂载 /api/*（OAuth、会话、AI 代理），与 Vercel api/[...path].js 共用逻辑。
 */
export function apiDevPlugin() {
  return {
    name: 'timewalker-api-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || ''
        if (!rawUrl.startsWith('/api')) {
          next()
          return
        }
        const pathname = rawUrl.split('?')[0]
        const env = loadEnv(server.config.mode, server.config.envDir || process.cwd(), '')
        const prev = { ...process.env }
        Object.assign(process.env, env)
        routeApi(req, res, pathname, req.method || 'GET')
          .catch((e) => {
            console.error('[api-dev]', e)
            res.statusCode = 500
            res.end(JSON.stringify({ error: 'SERVER_ERROR' }))
          })
          .finally(() => {
            Object.assign(process.env, prev)
          })
      })
    },
  }
}
