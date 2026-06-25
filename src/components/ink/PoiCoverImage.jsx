import React, { useEffect, useState } from 'react'
import { searchPOIImage } from '../../services/imageService.js'
import { DISCOVER_PLACEHOLDER_IMAGES } from '../../constants/shuiMoAssets.js'

export default function PoiCoverImage({
  poi,
  language,
  placeholderIndex = 0,
  className = '',
  rounded = 'lg',
}) {
  const [src, setSrc] = useState(
    DISCOVER_PLACEHOLDER_IMAGES[placeholderIndex % DISCOVER_PLACEHOLDER_IMAGES.length]
  )

  useEffect(() => {
    let cancelled = false
    searchPOIImage(poi?.name, language)
      .then((r) => {
        if (!cancelled && r?.url) setSrc(r.url)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [poi?.name, language])

  return (
    <img
      className={`ink-poi-cover ink-poi-cover--${rounded} ${className}`.trim()}
      src={src}
      alt=""
      loading="lazy"
    />
  )
}
