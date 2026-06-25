/** 定位失败时的默认中心（北海老城一带） */
export const DEFAULT_LNG = Number.parseFloat(
  import.meta.env.VITE_DEMO_LNG || import.meta.env.VITE_FALLBACK_LNG || '109.120827'
)
export const DEFAULT_LAT = Number.parseFloat(
  import.meta.env.VITE_DEMO_LAT || import.meta.env.VITE_FALLBACK_LAT || '21.481254'
)

export const USE_DEMO_LOCATION =
  import.meta.env.VITE_USE_DEMO_LOCATION === 'true' ||
  import.meta.env.VITE_USE_DEMO_LOCATION === '1'

export function getDefaultPosition() {
  return { lng: DEFAULT_LNG, lat: DEFAULT_LAT }
}
