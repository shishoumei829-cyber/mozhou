import { loadEnv } from 'vite'
import axios from 'axios'

/**
 * 开发环境将 /api/chat 代理到 DeepSeek / Gemini，密钥仅留在服务端 .env。
 */
export function aiProxyPlugin() {
  return {
    name: 'timewalker-ai-proxy',
    configureServer(server) {
      server.middlewares.use('/api/chat', (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }

        let raw = ''
        req.on('data', (chunk) => {
          raw += chunk
        })
        req.on('end', async () => {
          const env = loadEnv(server.config.mode, server.config.envDir || process.cwd(), '')
          try {
            const body = JSON.parse(raw || '{}')
            const { messages, max_tokens = 512, temperature = 0.5 } = body
            if (!Array.isArray(messages) || !messages.length) {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ error: 'messages required' }))
              return
            }

            const provider = (env.VITE_AI_PROVIDER || 'deepseek').toLowerCase()
            let content = ''

            if (provider === 'gemini') {
              const key = env.VITE_GEMINI_API_KEY
              if (!key || key.includes('your_')) throw new Error('NO_GEMINI_KEY')
              const model = env.VITE_GEMINI_MODEL || 'gemini-2.5-flash'
              let system = ''
              let userText = ''
              for (const m of messages) {
                if (m.role === 'system') system += (system ? '\n' : '') + m.content
                else if (m.role === 'user') userText += (userText ? '\n' : '') + m.content
              }
              const geminiBody = {
                contents: [{ role: 'user', parts: [{ text: userText || ' ' }] }],
                generationConfig: { maxOutputTokens: max_tokens, temperature },
              }
              if (system) geminiBody.systemInstruction = { parts: [{ text: system }] }
              const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
              const resp = await axios.post(url, geminiBody, {
                params: { key },
                headers: { 'Content-Type': 'application/json' },
                timeout: 30000,
              })
              content =
                resp.data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
            } else {
              const key = env.VITE_DEEPSEEK_API_KEY
              if (!key || key.includes('your_')) throw new Error('NO_DEEPSEEK_KEY')
              const url = env.VITE_DEEPSEEK_URL || 'https://api.deepseek.com/chat/completions'
              const resp = await axios.post(
                url,
                {
                  model: 'deepseek-chat',
                  messages,
                  max_tokens,
                  temperature,
                },
                {
                  headers: {
                    Authorization: `Bearer ${key}`,
                    'Content-Type': 'application/json',
                  },
                  timeout: 30000,
                }
              )
              content = resp.data?.choices?.[0]?.message?.content?.trim() || ''
            }

            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ content: content.trim() }))
          } catch (e) {
            const code = e?.message || 'PROXY_ERROR'
            res.statusCode = code.includes('NO_') ? 503 : 502
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: code }))
          }
        })
      })
    },
  }
}
