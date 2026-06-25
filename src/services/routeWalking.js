import AMapLoader from '@amap/amap-jsapi-loader'

/**
 * Sum walking distance/time along consecutive [lng,lat] points via AMap.Walking.
 */
export async function sumWalkingLegs(pointsLngLat, apiKey) {
  if (!apiKey || apiKey.includes('your_') || pointsLngLat.length < 2) return null
  try {
    const AMap = await AMapLoader.load({
      key: apiKey,
      version: '2.0',
      plugins: ['AMap.Walking'],
    })
    let totalDist = 0
    let totalTime = 0
    for (let i = 0; i < pointsLngLat.length - 1; i++) {
      const leg = await new Promise((resolve) => {
        try {
          const walking = new AMap.Walking({
            map: null,
            hideMarkers: true,
          })
          walking.search(pointsLngLat[i], pointsLngLat[i + 1], (status, result) => {
            if (status === 'complete' && result?.routes?.length) {
              const r = result.routes[0]
              resolve({ distance: r.distance || 0, time: r.time || 0 })
            } else resolve(null)
          })
        } catch {
          resolve(null)
        }
      })
      if (!leg) return null
      totalDist += leg.distance
      totalTime += leg.time
    }
    return { distanceMeters: totalDist, timeSeconds: totalTime }
  } catch {
    return null
  }
}
