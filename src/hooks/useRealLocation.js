import { useState, useEffect, useCallback, useRef } from 'react'
import { getLastLocation, saveLastLocation } from '../services/offlineStorage.js'
import { USE_DEMO_LOCATION, getDefaultPosition } from '../utils/defaultLocation.js'

function gpsErrorMessage(code, language) {
  if (code === 1) {
    return language === 'en'
      ? 'Location permission denied. Allow access in browser or system settings.'
      : '未获得定位权限，请在浏览器或系统设置中允许定位'
  }
  if (code === 2) {
    return language === 'en' ? 'Position unavailable' : '暂时无法获取位置信息'
  }
  if (code === 3) {
    return language === 'en' ? 'Location request timed out' : '定位超时，请移至开阔处后重试'
  }
  return language === 'en' ? 'Could not get GPS location' : '无法获取 GPS 定位'
}

/**
 * 真实 GPS 定位；失败时不写入虚假默认坐标（演示模式除外）。
 */
export default function useRealLocation(language = 'zh') {
  const [position, setPosition] = useState(null)
  const [locating, setLocating] = useState(true)
  const [error, setError] = useState(null)
  const [source, setSource] = useState(null)
  const watchIdRef = useRef(null)

  const applyPosition = useCallback((pos, src) => {
    if (!pos?.lat || !pos?.lng) return
    setPosition(pos)
    setSource(src)
    setError(null)
    saveLastLocation({ ...pos, source: src, timestamp: Date.now() })
  }, [])

  const runGps = useCallback(() => {
    if (USE_DEMO_LOCATION) {
      const demo = getDefaultPosition()
      applyPosition(demo, 'demo')
      setLocating(false)
      return
    }

    if (!navigator.geolocation) {
      setLocating(false)
      setError(language === 'en' ? 'Geolocation not supported' : '当前环境不支持定位')
      return
    }

    setLocating(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyPosition(
          { lat: pos.coords.latitude, lng: pos.coords.longitude },
          'gps'
        )
        setLocating(false)
      },
      (err) => {
        setLocating(false)
        setError(gpsErrorMessage(err?.code, language))
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 }
    )
  }, [applyPosition, language])

  const applyCity = useCallback(
    (city) => {
      if (!city) return
      applyPosition({ lat: city.lat, lng: city.lng }, 'city')
      setLocating(false)
      setError(null)
    },
    [applyPosition]
  )

  useEffect(() => {
    if (USE_DEMO_LOCATION) {
      runGps()
      return undefined
    }

    const cached = getLastLocation()
    if (cached?.lat != null && cached?.lng != null && cached.source === 'gps') {
      setPosition({ lat: cached.lat, lng: cached.lng })
      setSource('gps')
    }

    runGps()

    if (navigator.geolocation?.watchPosition) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          applyPosition(
            { lat: pos.coords.latitude, lng: pos.coords.longitude },
            'gps'
          )
          setLocating(false)
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
      )
    }

    return () => {
      if (watchIdRef.current != null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [runGps, applyPosition])

  return {
    position,
    locating,
    error,
    source,
    runGps,
    applyCity,
    setError,
  }
}
