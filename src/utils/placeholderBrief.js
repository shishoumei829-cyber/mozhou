import { t } from '../services/i18n.js'

/** 在 AI 返回前给用户可扫读的占位，避免空白与布局跳动 */
export function buildPlaceholderBrief(poi, language = 'zh') {
  const name = poi?.name || ''
  const isEn = language === 'en'
  return {
    headline: isEn ? `${name}` : name,
    desc: isEn ? 'Loading your brief…' : t('home.briefLoading', language),
    bullets: [],
    hook: '',
    era: '',
    year: '',
    tip: '',
    tags: [],
    category: poi?.type || poi?.category || '',
    _loading: true,
    _enriched: false,
    _placeholder: true,
  }
}
