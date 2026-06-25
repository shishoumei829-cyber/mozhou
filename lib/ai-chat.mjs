import axios from 'axios'

export async function runAiChat(body, env = process.env) {
  const { messages, max_tokens = 512, temperature = 0.5 } = body
  if (!Array.isArray(messages) || !messages.length) {
    throw new Error('MESSAGES_REQUIRED')
  }

  const provider = (env.AI_PROVIDER || env.VITE_AI_PROVIDER || 'deepseek').toLowerCase()

  if (provider === 'gemini') {
    const key = env.GEMINI_API_KEY
    if (!key || key.includes('your_')) throw new Error('NO_GEMINI_KEY')
    const model = env.GEMINI_MODEL || env.VITE_GEMINI_MODEL || 'gemini-2.5-flash'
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
    return (
      resp.data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
    ).trim()
  }

  const key = env.DEEPSEEK_API_KEY
  if (!key || key.includes('your_')) throw new Error('NO_DEEPSEEK_KEY')
  const url = env.DEEPSEEK_URL || env.VITE_DEEPSEEK_URL || 'https://api.deepseek.com/chat/completions'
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
  return resp.data?.choices?.[0]?.message?.content?.trim() || ''
}
