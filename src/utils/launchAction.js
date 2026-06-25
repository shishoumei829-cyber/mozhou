/** PWA / 书签快捷方式 URL 参数：/?action=nearby | discover | map（map 为旧别名） */

export const LAUNCH_ACTION = {
  NEARBY: 'nearby',
  DISCOVER: 'discover',
  MAP: 'map',
}

export function parseLaunchAction(search) {
  const action = new URLSearchParams(search || '').get('action')
  if (
    action === LAUNCH_ACTION.NEARBY ||
    action === LAUNCH_ACTION.DISCOVER ||
    action === LAUNCH_ACTION.MAP
  ) {
    return action
  }
  return null
}

export function stripLaunchActionSearch(search) {
  const params = new URLSearchParams(search || '')
  if (!params.has('action')) return search || ''
  params.delete('action')
  const rest = params.toString()
  return rest ? `?${rest}` : ''
}

export function getNearbyShortcutUrl() {
  if (typeof window === 'undefined') return '/?action=nearby'
  return `${window.location.origin}${window.location.pathname.replace(/\/$/, '') || ''}/?action=nearby`
}
