/** True when VITE_FEEDBACK_MAILTO is a usable mailto link (not empty / bare "mailto:"). */
export function hasFeedbackMailto(href) {
  if (!href || typeof href !== 'string') return false
  const trimmed = href.trim()
  if (!trimmed || trimmed === 'mailto:' || trimmed === 'mailto') return false
  return /^mailto:.+@.+\./i.test(trimmed)
}
