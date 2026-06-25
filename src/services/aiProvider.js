import axios from 'axios'

const DEEPSEEK_URL = import.meta.env.VITE_DEEPSEEK_URL || 'https://api.deepseek.com/chat/completions'
const DEEPSEEK_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash'

const PROXY_URL = import.meta.env.VITE_AI_PROXY_URL || '/api/chat'
const USE_PROXY =
  import.meta.env.PROD ||
  import.meta.env.VITE_AI_USE_PROXY === 'true' ||
  (import.meta.env.DEV && import.meta.env.VITE_AI_USE_PROXY !== 'false')

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function proxyChat(messages, { max_tokens = 512, temperature = 0.7 } = {}) {
  const response = await axios.post(
    PROXY_URL,
    { messages, max_tokens, temperature },
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
      validateStatus: () => true,
    }
  )
  if (response.status >= 400) {
    const err = response.data?.error || `PROXY_${response.status}`
    throw new Error(err)
  }
  return (response.data?.content || '').trim()
}

async function deepseekChat(messages, { max_tokens = 512, temperature = 0.7 } = {}) {
  if (!DEEPSEEK_KEY || DEEPSEEK_KEY.includes('your_')) {
    throw new Error('NO_DEEPSEEK_KEY')
  }
  const response = await axios.post(
    DEEPSEEK_URL,
    {
      model: 'deepseek-chat',
      messages,
      max_tokens,
      temperature,
    },
    {
      headers: {
        Authorization: `Bearer ${DEEPSEEK_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  )
  return response.data?.choices?.[0]?.message?.content?.trim() || ''
}

function messagesToGeminiParts(messages) {
  let system = ''
  let userText = ''
  for (const m of messages) {
    if (m.role === 'system') system += (system ? '\n' : '') + m.content
    else if (m.role === 'user') userText += (userText ? '\n' : '') + m.content
  }
  return {
    system,
    userText: userText || ' ',
  }
}

async function geminiChat(messages, { max_tokens = 512, temperature = 0.7 } = {}) {
  if (!GEMINI_KEY || GEMINI_KEY.includes('your_')) {
    throw new Error('NO_GEMINI_KEY')
  }
  const { system, userText } = messagesToGeminiParts(messages)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`
  const body = {
    contents: [{ role: 'user', parts: [{ text: userText }] }],
    generationConfig: {
      maxOutputTokens: max_tokens,
      temperature,
    },
  }
  if (system) {
    body.systemInstruction = { parts: [{ text: system }] }
  }
  const response = await axios.post(url, body, {
    params: { key: GEMINI_KEY },
    headers: { 'Content-Type': 'application/json' },
    timeout: 30000,
  })
  const text =
    response.data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
  return text.trim()
}

async function directChat(messages, options) {
  const provider = (import.meta.env.VITE_AI_PROVIDER || 'deepseek').toLowerCase()
  const run = provider === 'gemini' ? geminiChat : deepseekChat
  return run(messages, options)
}

export async function chatCompletion(messages, options = {}) {
  const attempts = []

  if (USE_PROXY) {
    attempts.push(() => proxyChat(messages, options))
  }
  if (!import.meta.env.PROD) {
    attempts.push(() => directChat(messages, options))
  }

  let lastErr
  for (const run of attempts) {
    try {
      return await run()
    } catch (e) {
      lastErr = e
      await sleep(600)
    }
  }
  throw lastErr
}
