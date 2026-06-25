const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']

/** 将数量转为文言计数（如 3→三，24→廿四），用于我的页竖排统计 */
export function toClassicalCount(n) {
  const num = Math.max(0, Math.floor(Number(n) || 0))
  if (num === 0) return '零'
  if (num < 10) return DIGITS[num]
  if (num === 10) return '十'
  if (num < 20) return `十${num > 10 ? DIGITS[num - 10] : ''}`
  if (num < 30) return `廿${num % 10 ? DIGITS[num % 10] : ''}`
  if (num < 40) return `卅${num % 10 ? DIGITS[num % 10] : ''}`
  if (num < 100) {
    const tens = Math.floor(num / 10)
    const ones = num % 10
    return `${DIGITS[tens]}十${ones ? DIGITS[ones] : ''}`
  }
  if (num < 1000) {
    const hundreds = Math.floor(num / 100)
    const rest = num % 100
    const head = hundreds === 1 ? '百' : `${DIGITS[hundreds]}百`
    if (rest === 0) return head
    if (rest < 10) return `${head}零${DIGITS[rest]}`
    return head + toClassicalCount(rest).replace(/^一十/, '十')
  }
  return String(num)
}
