import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom'
import useDynamicPOIs from './hooks/useDynamicPOIs.js'
import SearchDrawer from './components/SearchDrawer.jsx'
import ShareDrawer from './components/ShareDrawer.jsx'
import Privacy from './components/Privacy.jsx'
import Terms from './components/Terms.jsx'
import ConsentGate, { hasConsent } from './components/ConsentGate.jsx'
import UpdatePrompt from './components/UpdatePrompt.jsx'
import { ToastProvider, useToast } from './components/Toast.jsx'
import useNetworkStatus from './hooks/useNetworkStatus.js'
import { searchPOIImage } from './services/imageService.js'
import { enrichPOI, searchRelatedPOIs } from './services/poiService.js'
import InkHeader from './components/layout/InkHeader.jsx'
import InkBottomNav from './components/layout/InkBottomNav.jsx'
import YacangView from './components/ink/YacangView.jsx'
import VisitedTracesView from './components/ink/VisitedTracesView.jsx'
import CityFootprintsView from './components/ink/CityFootprintsView.jsx'
import LaunchScreen from './components/ink/LaunchScreen.jsx'
import { notifyPlaceIfEnabled } from './utils/placeNotification.js'
import {
  getSavedPOIs,
  saveSavedPOIs,
  getVisitedPOIs,
  saveVisitedPOIs,
  saveLastLocation,
  getUserPreferences,
  saveUserPreferences,
  getStorageStats,
  clearAllData,
} from './services/offlineStorage.js'
import { t } from './services/i18n.js'
import { poiDetailPath, parsePoiFromLocation, resolvePoiFromStores } from './utils/poiUrl.js'
import { hasFeedbackMailto } from './utils/feedbackMailto.js'
import { USE_DEMO_LOCATION } from './utils/defaultLocation.js'
import PlaceSpotlight from './components/PlaceSpotlight.jsx'
import NearbySheet from './components/NearbySheet.jsx'
import DiscoverTab from './components/DiscoverTab.jsx'
import ExploreHome from './components/ExploreHome.jsx'
import { CITY_PRESETS, nearestPresetCityId, matchCityFromAddress, cityDisplayName } from './constants/cities.js'
import { toClassicalCount } from './utils/chineseNumeral.js'
import { enrichPoiDistances, allowsProximityAlerts } from './utils/poiDistance.js'
import useRealLocation from './hooks/useRealLocation.js'
import ProfileSheet from './components/ProfileSheet.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import LoginGate from './components/LoginGate.jsx'
import { useInkPageMotion } from './hooks/useInkPageMotion.js'
import { inkDetailBullets, inkDetailHero, inkTap } from './animations/inkMotion.js'
import {
  getAuthSession,
  refreshAuthFromServer,
  logoutFromServer,
  deleteAccountOnServer,
  parseAuthCallbackSearch,
  stripAuthParamsFromUrl,
  providerLabel,
} from './services/auth.js'
import {
  getUserProfile,
  saveUserProfile,
  hasCompletedProfile,
  formatProfileSummary,
} from './services/userProfile.js'
import { clearEnrichCaches } from './services/poiService.js'
import { resolveLocationMode } from './utils/locationMode.js'
import { openExternalMapNavigation } from './utils/openExternalMap.js'
import {
  LAUNCH_ACTION,
  parseLaunchAction,
  stripLaunchActionSearch,
} from './utils/launchAction.js'
import ShortcutGuide from './components/ShortcutGuide.jsx'

function formatDistance(meters) {
  if (meters < 1000) return Math.round(meters) + 'm'
  return (meters / 1000).toFixed(1) + 'km'
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1) return '0 B'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(2)} MB`
}

const LOCATION_MODE_I18N = {
  demo: 'modeDemo',
  gps: 'modeGps',
  city: 'modeCity',
  fallback: 'modeFallback',
}

const TopBar = ({
  language,
  onSearch,
  onOpenCityPicker,
  cityPrimary,
  locationMode,
  profileSummary,
  onOpenProfile,
}) => (
  <header className="app-topbar">
    <button
      type="button"
      className="topbar-location-hit"
      onClick={onOpenCityPicker}
      aria-label={t('geo.pickCity', language)}
    >
      <div className="topbar-location-label-row">
        <span className="topbar-location-label">{t('app.name', language)}</span>
        {locationMode && locationMode !== 'locating' && locationMode !== 'gps' && LOCATION_MODE_I18N[locationMode] && (
          <span className={`topbar-mode-badge mode-${locationMode}`}>
            {t(`topbar.${LOCATION_MODE_I18N[locationMode]}`, language)}
          </span>
        )}
      </div>
      <div className="topbar-city-row">
        <span className="topbar-location-name topbar-city-text">{cityPrimary}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--ink-s)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </button>
    <button type="button" className="topbar-profile-chip" onClick={onOpenProfile} title={profileSummary}>
      <span className="topbar-profile-chip-text">{profileSummary}</span>
    </button>
    <button
      type="button"
      className="topbar-search-btn"
      onClick={onSearch}
      aria-label={t('search.open', language)}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
    </button>
  </header>
)

const DetailView = ({
  poi,
  onBack,
  onToggleSave,
  isSaved,
  language,
  onShare,
  onNavigateExternal,
  relatedPOIs,
  onSelectRelated,
}) => {
  const [image, setImage] = useState(null)
  const [heroFailed, setHeroFailed] = useState(false)
  const pageRef = useInkPageMotion([poi?.id, language])
  const heroRef = useRef(null)
  const bulletsRef = useRef(null)

  const cityHint = useMemo(() => {
    if (!poi?.address) return ''
    const m = String(poi.address).match(/^(.{2,8}?[省市])/)
    return m ? m[1].replace(/[区县]$/, '') : ''
  }, [poi?.address])

  useEffect(() => {
    if (poi?.name) {
      setHeroFailed(false)
      searchPOIImage(poi.name, language, cityHint)
        .then(img => {
          setImage(img)
        })
        .catch(() => setImage(null))
    }
  }, [poi?.name, poi?.address, language, cityHint])

  useEffect(() => {
    if (!heroRef.current) return undefined
    return inkDetailHero(heroRef.current)
  }, [poi?.id])

  useEffect(() => {
    if (poi?._loading || !poi?.bullets?.length || !bulletsRef.current) return undefined
    return inkDetailBullets(bulletsRef.current)
  }, [poi?.id, poi?._loading, poi?.bullets?.join('|')])

  const showPhoto = image?.url && !heroFailed

  return (
    <div ref={pageRef} className="detail-sheet-view ink-motion-page">
      <div className="tw-sheet-handle detail-sheet-handle" aria-hidden />
      <div ref={heroRef} className="detail-hero" style={{ position: 'relative' }}>
        {showPhoto && (
          <>
            <img
              src={image.url}
              alt=""
              loading="lazy"
              decoding="async"
              onError={() => setHeroFailed(true)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.4) 100%)',
            }}/>
          </>
        )}
        {!showPhoto && (
          <div className="detail-hero-pattern">
            <div style={{ background: 'var(--sk-l)' }}/><div style={{ background: 'var(--sk)' }}/>
            <div style={{ background: 'var(--sk)' }}/><div style={{ background: 'var(--sk-l)' }}/>
          </div>
        )}
        <div className="detail-hero-overlay">
          <div className="detail-era">
            <div className="detail-era-line"/>
            <span className="detail-era-text">{poi.era || t('detail.era', language)}</span>
          </div>
          <div className="detail-name" style={showPhoto ? { color: '#fff' } : {}}>{poi.name}</div>
        </div>
        <button type="button" className="detail-back-btn" onClick={onBack} aria-label={t('detail.back', language)}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ink-m)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <button type="button" className="detail-bookmark-btn" onClick={() => onToggleSave(poi)} aria-label={isSaved ? t('saved.title', language) : t('saved.wantToGo', language)}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill={isSaved ? 'var(--sk-m)' : 'none'} stroke="var(--sk-m)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
          </svg>
        </button>
        <button
          type="button"
          className="detail-share-btn"
          onClick={() => onShare(poi)}
          aria-label={t('share.title', language)}
          style={{
            position: 'absolute',
            top: 12,
            right: 50,
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: 'none',
            boxShadow: 'var(--shadow-sm)',
            transition: 'all 0.2s ease',
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
        </button>
        {(showPhoto && image?.author) || (!showPhoto && poi.name) ? (
          <div style={{
            position: 'absolute',
            bottom: 8,
            right: 12,
            fontSize: 8,
            color: 'rgba(255,255,255,0.7)',
          }}>
            {showPhoto && image?.author
              ? `Photo by ${image.author}`
              : t('detail.photoStock', language)}
          </div>
        ) : null}
      </div>
    <div className="detail-tags" aria-label={language === 'en' ? 'Tags' : '标签'} data-ink-item>
      {(poi.tags && poi.tags.length > 0 ? poi.tags : [t('detail.exploring', language)]).slice(0, 4).map((tag, i) => (
        <span key={i} className="detail-tag detail-tag-readonly">{tag}</span>
      ))}
    </div>
    <div style={{ flex: 1, overflow: 'auto' }}>
      <div className="detail-body">
        <p className="detail-tailored-hint" data-ink-item>{t('detail.tailoredBanner', language)}</p>
        {poi.headline && <p className="detail-headline" data-ink-item>{poi.headline}</p>}
        {poi._loading && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 6, marginBottom: 14, padding: '8px 0',
          }}>
            <div className="loading-spinner-sm" />
            <span style={{ fontSize: 10, color: 'var(--ink-s)' }}>{t('detail.aiGenerating', language)}</span>
          </div>
        )}
        {!poi._loading && poi.bullets?.length > 0 && (
          <div className="detail-bullets-wrap">
            <div className="detail-bullets-title">{t('detail.bulletsTitle', language)}</div>
            <ul className="detail-bullets" ref={bulletsRef}>
              {poi.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        )}
        {!poi._loading && !poi.bullets?.length && poi.desc && <p className="detail-desc">{poi.desc}</p>}
        {!poi._loading && poi._aiUnavailable && (
          <p className="detail-ai-unavailable">{t('detail.aiUnavailable', language)}</p>
        )}
        {!poi._loading && (
          <div className="detail-nav-actions detail-nav-actions--single">
            <button type="button" className="detail-nav-btn primary" onClick={onNavigateExternal}>
              {t('home.openInMaps', language)}
            </button>
          </div>
        )}
        <p className="detail-ai-disclaimer">{t('detail.aiDisclaimer', language)}</p>
        <div className="detail-stats">
          <div className="detail-stat-card">
            <div className="detail-stat-label">{t('detail.year', language)}</div>
            <div className="detail-stat-value">{poi.year || '--'}<span className="detail-stat-unit">{t('detail.yearUnit', language)}</span></div>
          </div>
          <div className="detail-stat-card">
            <div className="detail-stat-label">{t('detail.type', language)}</div>
            <div className="detail-stat-value" style={{ fontSize: 12 }}>{poi.category || poi.type || '--'}</div>
          </div>
        </div>
        <div className="detail-tip">
          <div className="detail-tip-title">
            {poi.hook && !poi._loading ? t('detail.actionHint', language) : t('detail.tipTitle', language)}
          </div>
          <div className="detail-tip-text">
            {poi.hook && !poi._loading
              ? poi.hook
              : poi.tip
                ? poi.tip
                : poi._loading
                  ? t('detail.tipGenerating', language)
                  : t('detail.noTip', language)}
          </div>
        </div>

        {relatedPOIs?.length > 0 && (
          <div className="detail-related">
            <div className="detail-bullets-title">{t('detail.relatedTitle', language)}</div>
            {relatedPOIs.map((rel) => (
              <button
                key={rel.id}
                type="button"
                className="detail-related-row"
                onClick={() => onSelectRelated?.(rel)}
              >
                <span>
                  <div className="detail-related-name">{rel.name}</div>
                  <div className="detail-related-meta">
                    {rel.headline || rel.type || rel.address || ''}
                  </div>
                </span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="2">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)
}

const MeView = ({
  visitedCount,
  savedCount,
  language,
  onLanguageChange,
  visitedItems,
  onShowPrivacy,
  onShowTerms,
  feedbackMailto,
  icpNumber,
  themeMode,
  onThemeCycle,
  notificationsEnabled,
  onNotificationsToggle,
  toast,
  onClearAllOffline,
  onEditProfile,
  profileSummary,
  onSelectPOI,
  onOpenExplored,
  onOpenSaved,
  onOpenFootprints,
  authSession,
  onLogout,
  onDeleteAccount,
}) => {
  const [statsOpen, setStatsOpen] = useState(false)
  const pageRef = useInkPageMotion([language, authSession?.displayName])
  const [aboutOpen, setAboutOpen] = useState(false)
  const showFeedback = hasFeedbackMailto(feedbackMailto)

  const storageStats = useMemo(() => getStorageStats(), [visitedItems.length, savedCount, visitedCount])

  const uniqueCities = useMemo(() => {
    const cities = new Set()
    visitedItems.forEach(poi => {
      if (poi.city) cities.add(poi.city)
      else if (poi.address) {
        const cityMatch = poi.address.match(/(.+?[市省区县])/)
        if (cityMatch) cities.add(cityMatch[1])
      }
    })
    return cities.size
  }, [visitedItems])

  const recentVisits = useMemo(() => {
    return [...visitedItems]
      .sort((a, b) => new Date(b.visitedAt) - new Date(a.visitedAt))
      .slice(0, 5)
  }, [visitedItems])

  const cityBuckets = useMemo(() => {
    const m = new Map()
    visitedItems.forEach((poi) => {
      let c = poi.city
      if (!c && poi.address) {
        const match = String(poi.address).match(/(.{2,12}?[市省])/)
        c = match ? match[1] : '—'
      }
      if (!c) c = '—'
      m.set(c, (m.get(c) || 0) + 1)
    })
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [visitedItems])

  const last30 = useMemo(() => {
    const now = Date.now()
    const dayMs = 86400000
    const buckets = Array(30).fill(0)
    visitedItems.forEach((poi) => {
      if (!poi.visitedAt) return
      const t = new Date(poi.visitedAt).getTime()
      const day = Math.floor((now - t) / dayMs)
      if (day >= 0 && day < 30) buckets[29 - day] += 1
    })
    const max = Math.max(1, ...buckets)
    return { buckets, max }
  }, [visitedItems])

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now - date
    const days = Math.floor(diff / 86400000)
    if (days === 0) return language === 'en' ? 'Today' : '今天'
    if (days === 1) return language === 'en' ? 'Yesterday' : '昨天'
    if (days < 7) return language === 'en' ? `${days} days ago` : `${days}天前`
    return `${date.getMonth() + 1}/${date.getDate()}`
  }

  const handleNotificationsClick = async () => {
    const next = !notificationsEnabled
    if (next && typeof Notification !== 'undefined') {
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission()
        if (perm !== 'granted') {
          toast?.warning?.(language === 'en' ? 'Notifications blocked' : '未授予通知权限')
        }
      } else if (Notification.permission === 'denied') {
        toast?.warning?.(language === 'en' ? 'Enable notifications in system settings' : '请在系统设置中开启通知')
        return
      }
    }
    onNotificationsToggle(next)
  }

  return (
    <>
    <div ref={pageRef} className="me-ink ink-motion-page">
        <div className="me-ink-seal" aria-hidden data-ink-item>
          {language === 'en' ? 'T' : '旅'}
        </div>
        <h2 className="me-ink-name" data-ink-item>{authSession?.displayName || t('me.traveler', language)}</h2>
        <p className="me-ink-tagline" data-ink-item>
          {authSession?.provider
            ? `${providerLabel(authSession.provider, language)} · ${profileSummary || t('me.explorer', language)}`
            : profileSummary || t('me.explorer', language)}
        </p>

        <div className="me-ink-stats">
          <button type="button" className="me-ink-stat" onClick={() => onOpenFootprints?.()}>
            <p className="me-ink-stat-vertical">
              {language === 'en'
                ? `${uniqueCities || 0} Cities`
                : `踏足${toClassicalCount(uniqueCities || 0)}城`}
            </p>
            <div className="me-ink-brush-divider me-ink-stat-divider" />
            <span className="me-ink-stat-caption">{t('me.cities', language)}</span>
          </button>
          <div className="me-ink-stat-sep" aria-hidden />
          <button type="button" className="me-ink-stat" onClick={() => onOpenExplored?.()}>
            <p className="me-ink-stat-vertical">
              {language === 'en'
                ? `Visited ${visitedCount || 0}`
                : `寻芳${toClassicalCount(visitedCount || 0)}`}
            </p>
            <div className="me-ink-brush-divider me-ink-stat-divider" />
            <span className="me-ink-stat-caption">{t('me.explored', language)}</span>
          </button>
          <div className="me-ink-stat-sep" aria-hidden />
          <button type="button" className="me-ink-stat" onClick={() => onOpenSaved?.()}>
            <p className="me-ink-stat-vertical">
              {language === 'en'
                ? `Saved ${savedCount || 0}`
                : `心印${toClassicalCount(savedCount || 0)}`}
            </p>
            <div className="me-ink-brush-divider me-ink-stat-divider" />
            <span className="me-ink-stat-caption">{t('me.saved', language)}</span>
          </button>
        </div>

        <h3 className="me-ink-section-title">
          {t('me.traces', language)}
        </h3>

        {recentVisits.map((poi, index) => (
              <button
                type="button"
                key={poi.id || index}
                className="me-ink-trace ink-rise"
                style={{ '--ink-delay': `${0.26 + index * 0.05}s` }}
                onClick={() => onSelectPOI?.(poi)}
              >
                <div className="me-ink-timeline-dot">
                  <span />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ fontSize: 15 }}>{poi.name}</strong>
                    <span className="me-ink-stat-en">{formatDate(poi.visitedAt)}</span>
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--sm-on-surface-variant)', lineHeight: 1.5 }}>
                    {poi.headline || poi.address || poi.category || ''}
                  </p>
                </div>
              </button>
            ))}

        <div className="me-ink-brush-divider" />

        <div className="me-settings" style={{ maxWidth: 400, margin: '0 auto' }}>
          <div
            className="me-setting-row"
            role="button"
            tabIndex={0}
            onClick={() => onOpenFootprints?.()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setStatsOpen(true)
              }
            }}
          >
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M18 20V10M12 20V4M6 20v-6"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('me.stats', language)}</span>
            </div>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
          <div className="me-setting-row" onClick={onEditProfile}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('me.profile', language)}</span>
            </div>
            <span style={{ fontSize: 9, color: 'var(--ink-s)', maxWidth: 120, textAlign: 'right', lineHeight: 1.3 }}>
              {profileSummary}
            </span>
          </div>
          <div className="me-setting-row" onClick={() => onLanguageChange(language === 'zh' ? 'en' : 'zh')}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('me.language', language)}</span>
            </div>
            <span style={{ fontSize: 10, color: 'var(--ink-s)' }}>{language === 'zh' ? '中文' : 'English'}</span>
          </div>
          <ShortcutGuide language={language} toast={toast} />
          <div className="me-setting-row" onClick={onThemeCycle}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('me.theme', language)}</span>
            </div>
            <span style={{ fontSize: 10, color: 'var(--ink-s)' }}>
              {themeMode === 'light' ? t('me.themeLight', language) : themeMode === 'dark' ? t('me.themeDark', language) : t('me.themeSystem', language)}
            </span>
          </div>
          <div className="me-setting-row" onClick={handleNotificationsClick}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
                </svg>
              </div>
              <div>
                <span className="me-setting-label">{t('me.notifications', language)}</span>
                <div className="me-setting-sublabel">{t('me.notificationsHint', language)}</div>
              </div>
            </div>
            <span style={{ fontSize: 10, color: 'var(--ink-s)' }}>
              {notificationsEnabled ? t('me.notificationsOn', language) : t('me.notificationsOff', language)}
            </span>
          </div>
          <div className="me-setting-row me-setting-row--static">
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="7.5 4.21 12 6.81 16.5 4.21"/><polyline points="7.5 19.79 7.5 14.6 3 12"/><polyline points="21 12 16.5 14.6 16.5 19.79"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('me.offlineData', language)}</span>
            </div>
            <span style={{ fontSize: 10, color: 'var(--ink-s)' }}>{formatBytes(storageStats.totalSize)}</span>
          </div>
          <div className="me-setting-row" onClick={onClearAllOffline}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('me.clearData', language)}</span>
            </div>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
          {showFeedback && (
          <div
            className="me-setting-row"
            onClick={() => {
              window.location.href = feedbackMailto
            }}
          >
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <span className="me-setting-label">{language === 'en' ? 'Feedback' : '意见反馈'}</span>
            </div>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
          )}
          <div className="me-setting-row" onClick={onShowPrivacy}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                </svg>
              </div>
              <span className="me-setting-label">{language === 'en' ? 'Privacy Policy' : '隐私政策'}</span>
            </div>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
          {authSession?.provider && (
          <div className="me-setting-row" onClick={onLogout}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('auth.logout', language)}</span>
            </div>
            <span style={{ fontSize: 9, color: 'var(--ink-s)' }}>
              {providerLabel(authSession.provider, language)}
            </span>
          </div>
          )}
          {authSession?.provider && authSession.provider !== 'guest' && (
          <div className="me-setting-row" onClick={onDeleteAccount}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('auth.deleteAccount', language)}</span>
            </div>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
          )}
          <div className="me-setting-row" onClick={() => onShowTerms()}>
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>
                </svg>
              </div>
              <span className="me-setting-label">{language === 'en' ? 'Terms of Service' : '用户协议'}</span>
            </div>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
          <div
            className="me-setting-row"
            role="button"
            tabIndex={0}
            onClick={() => setAboutOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setAboutOpen(true)
              }
            }}
          >
            <div className="me-setting-left">
              <div className="me-setting-icon">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
                </svg>
              </div>
              <span className="me-setting-label">{t('me.about', language)}</span>
            </div>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
              <path d="M9 18l6-6-6-6"/>
            </svg>
          </div>
        </div>
        <div style={{ padding: '18px 16px 28px', textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: 'var(--ink-xs)' }}>
            v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : ''}
          </div>
          {icpNumber ? (
            <div style={{ fontSize: 10, color: 'var(--ink-xs)', marginTop: 8 }}>
              {language === 'en' ? 'ICP filing' : '备案号'}：{icpNumber}
            </div>
          ) : null}
        </div>
    </div>
    {statsOpen && (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tw-stats-title"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 400,
          background: 'rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
        onClick={() => setStatsOpen(false)}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 430,
            background: '#fff',
            borderRadius: '20px 20px 0 0',
            padding: '20px 18px 28px',
            maxHeight: '78%',
            overflow: 'auto',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div id="tw-stats-title" style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>
            {t('me.statsDetailTitle', language)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-s)', marginBottom: 10 }}>{t('me.statsByCity', language)}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
            {cityBuckets.length === 0 ? (
              <span style={{ fontSize: 12, color: 'var(--ink-s)' }}>{t('me.statsEmpty', language)}</span>
            ) : (
              cityBuckets.map(([city, n]) => (
                <div key={city} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: 'var(--ink)' }}>{city}</span>
                  <span style={{ color: 'var(--sk-m)', fontWeight: 600 }}>{n}</span>
                </div>
              ))
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-s)', marginBottom: 10 }}>{t('me.statsLast30', language)}</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 52, marginBottom: 18 }}>
            {last30.buckets.map((v, i) => (
              <div
                key={i}
                title={String(v)}
                style={{
                  flex: 1,
                  minWidth: 2,
                  height: `${10 + (v / last30.max) * 42}px`,
                  background: 'var(--sk)',
                  borderRadius: 2,
                  opacity: 0.85,
                }}
              />
            ))}
          </div>
          <button
            type="button"
            style={{
              width: '100%',
              padding: '12px 0',
              borderRadius: 12,
              border: 'none',
              background: 'var(--bg)',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
            }}
            onClick={() => setStatsOpen(false)}
          >
            {t('detail.back', language)}
          </button>
        </div>
      </div>
    )}
    {aboutOpen && (
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 400,
          background: 'rgba(0,0,0,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
        onClick={() => setAboutOpen(false)}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 320,
            background: '#fff',
            borderRadius: 16,
            padding: '22px 18px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{t('app.name', language)}</div>
          <p style={{ fontSize: 12, color: 'var(--ink-m)', lineHeight: 1.6, marginBottom: 14 }}>
            {t('me.aboutBody', language)}
          </p>
          <div style={{ fontSize: 11, color: 'var(--ink-s)', marginBottom: 14 }}>
            v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : ''}
            {typeof __APP_BUILD_DATE__ !== 'undefined' ? ` · ${__APP_BUILD_DATE__}` : ''}
          </div>
          <button
            type="button"
            style={{
              width: '100%',
              padding: '11px 0',
              borderRadius: 12,
              border: 'none',
              background: 'var(--sk)',
              color: '#fff',
              fontSize: 13,
              cursor: 'pointer',
            }}
            onClick={() => setAboutOpen(false)}
          >
            {t('detail.back', language)}
          </button>
        </div>
      </div>
    )}
    </>
  )
}

const TimeWalkerApp = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isPortfolioEmbed =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('embed') === 'portfolio'
  const initialLaunchAction = parseLaunchAction(
    typeof window !== 'undefined' ? window.location.search : ''
  )
  const [showLaunch, setShowLaunch] = useState(
    () => !initialLaunchAction && !isPortfolioEmbed
  )
  const pendingLaunchActionRef = useRef(initialLaunchAction)
  const [authBootstrapped, setAuthBootstrapped] = useState(() => isPortfolioEmbed)
  const [authReady, setAuthReady] = useState(() => isPortfolioEmbed)
  const [authSession, setAuthSession] = useState(() => (isPortfolioEmbed ? null : getAuthSession()))
  const [consentReady, setConsentReady] = useState(() => hasConsent() || isPortfolioEmbed)
  const [confirmDeleteAccountOpen, setConfirmDeleteAccountOpen] = useState(false)
  const [showProfileSheet, setShowProfileSheet] = useState(
    () => !hasCompletedProfile() && !isPortfolioEmbed
  )
  const [userProfile, setUserProfile] = useState(() => getUserProfile())
  const [showProfileEditor, setShowProfileEditor] = useState(false)
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)
  const prefsInit = getUserPreferences()
  const [detailPOI, setDetailPOI] = useState(null)
  const [savedItems, setSavedItems] = useState(() => getSavedPOIs())
  const [visitedItems, setVisitedItems] = useState(() => getVisitedPOIs())
  const [nearbyPOIs, setNearbyPOIs] = useState([])
  const [language, setLanguage] = useState(() => prefsInit.language || 'zh')
  const {
    position: userLocation,
    locating: mapLocating,
    error: locateError,
    source: locationMetaSource,
    runGps,
    applyCity,
    setError: setLocateError,
  } = useRealLocation(language)
  const [themeMode, setThemeMode] = useState(() => prefsInit.themeMode || 'system')
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => !!prefsInit.notificationsEnabled)
  const [showSearch, setShowSearch] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [sharePOI, setSharePOI] = useState(null)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [pickedCityId, setPickedCityId] = useState(null)
  const [discoverManualCityId, setDiscoverManualCityId] = useState(null)
  const [discoverCityPickerOpen, setDiscoverCityPickerOpen] = useState(false)
  const [exploreSessionActive, setExploreSessionActive] = useState(
    () => sessionStorage.getItem('tw_explore_session') === '1'
  )
  const [placeAlert, setPlaceAlert] = useState(null)
  const [nearbySheetOpen, setNearbySheetOpen] = useState(false)
  const [relatedPOIs, setRelatedPOIs] = useState([])
  const locateErrorRef = useRef(null)
  useEffect(() => {
    locateErrorRef.current = locateError
  }, [locateError])

  const nearbyPOIsRef = useRef(nearbyPOIs)
  const userLocationRef = useRef(userLocation)
  const dwellStartRef = useRef({})
  const notifiedNearbyRef = useRef(new Set())
  const nearbySpotlightBootRef = useRef(false)

  useEffect(() => {
    nearbyPOIsRef.current = nearbyPOIs
  }, [nearbyPOIs])
  useEffect(() => {
    userLocationRef.current = userLocation
  }, [userLocation])

  const toast = useToast()
  const handleAuthLoggedIn = useCallback(() => {
    setAuthSession(getAuthSession())
    setAuthReady(true)
  }, [])

  useEffect(() => {
    if (isPortfolioEmbed) return
    refreshAuthFromServer().then((session) => {
      if (session) {
        setAuthSession(session)
        setAuthReady(true)
      }
      setAuthBootstrapped(true)
    })
  }, [isPortfolioEmbed])

  useEffect(() => {
    if (!authBootstrapped || isPortfolioEmbed) return
    const result = parseAuthCallbackSearch(window.location.search)
    if (!result) return
    stripAuthParamsFromUrl()
    if (result.type === 'success') {
      refreshAuthFromServer().then((session) => {
        if (session) {
          setAuthSession(session)
          setAuthReady(true)
          toast.success(t('auth.welcome', language))
        }
      })
    } else if (result.type === 'error') {
      toast.error(t('auth.loginFailed', language))
    }
  }, [authBootstrapped, isPortfolioEmbed, language, toast])

  const handleLogout = useCallback(async () => {
    await logoutFromServer()
    setAuthSession(null)
    setAuthReady(false)
    toast.info(t('auth.loggedOut', language))
  }, [language, toast])

  const executeDeleteAccount = useCallback(async () => {
    await deleteAccountOnServer()
    clearAllData()
    setSavedItems([])
    setVisitedItems([])
    setConfirmDeleteAccountOpen(false)
    setAuthSession(null)
    setAuthReady(false)
    toast.info(t('auth.accountDeleted', language))
  }, [language, toast])
  const online = useNetworkStatus(language)

  const currentTab = location.pathname.startsWith('/saved') || location.pathname.startsWith('/footprints')
    ? 'saved'
    : location.pathname.startsWith('/me')
      ? 'me'
      : location.pathname.startsWith('/discover')
        ? 'discover'
        : 'explore'

  const isSubPage =
    location.pathname.startsWith('/saved') || location.pathname.startsWith('/footprints')

  const savedPageFilter = new URLSearchParams(location.search).get('filter') || 'all'

  useEffect(() => {
    const apply = () => {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
      const resolved = themeMode === 'system' ? (prefersDark ? 'dark' : 'light') : themeMode
      document.documentElement.dataset.theme = resolved
    }
    apply()
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    const fn = () => apply()
    mq?.addEventListener?.('change', fn)
    return () => mq?.removeEventListener?.('change', fn)
  }, [themeMode])

  useEffect(() => {
    const path = location.pathname
    if (!path.startsWith('/poi/')) {
      setDetailPOI(null)
      return
    }
    const stub = parsePoiFromLocation(location)
    if (!stub?.id) return
    setDetailPOI((prev) => {
      const merged = resolvePoiFromStores(stub, savedItems, visitedItems, nearbyPOIs)
      if (
        prev &&
        prev.id === merged.id &&
        prev.name === merged.name &&
        prev.lat === merged.lat &&
        prev.lng === merged.lng
      ) {
        return prev
      }
      return {
        ...merged,
        _loading: !merged._enriched && !merged.headline,
      }
    })
  }, [location.pathname, location.search, savedItems, visitedItems, nearbyPOIs])

  useEffect(() => {
    const action = parseLaunchAction(location.search)
    if (!action) return
    pendingLaunchActionRef.current = action
    const rest = stripLaunchActionSearch(location.search)
    navigate(
      { pathname: location.pathname.startsWith('/poi/') ? '/' : location.pathname, search: rest },
      { replace: true }
    )
  }, [location.search, location.pathname, navigate])

  const applyPendingLaunchAction = useCallback(() => {
    const action = pendingLaunchActionRef.current
    if (!action) return
    pendingLaunchActionRef.current = null
    if (location.pathname.startsWith('/poi/')) return
    if (action === LAUNCH_ACTION.NEARBY) {
      if (!location.pathname.startsWith('/saved') && !location.pathname.startsWith('/me') && !location.pathname.startsWith('/footprints')) {
        setNearbySheetOpen(true)
      }
    } else if (action === LAUNCH_ACTION.MAP || action === LAUNCH_ACTION.DISCOVER) {
      if (!location.pathname.startsWith('/saved') && !location.pathname.startsWith('/me') && !location.pathname.startsWith('/footprints')) {
        navigate('/discover')
      }
    }
  }, [location.pathname, navigate])

  useEffect(() => {
    if (showLaunch || !consentReady) return
    applyPendingLaunchAction()
  }, [showLaunch, consentReady, applyPendingLaunchAction])


  const dismissPlaceAlert = useCallback(() => {
    setPlaceAlert(null)
    try {
      sessionStorage.setItem('tw_spotlight_dismissed', '1')
    } catch (_) {}
  }, [])

  const showPlaceAlert = useCallback((kind, poi) => {
    if (!poi?.id) return
    setPlaceAlert({ kind, poi })
    notifyPlaceIfEnabled(poi, kind, language, notificationsEnabled)
  }, [language, notificationsEnabled])

  useEffect(() => {
    if (USE_DEMO_LOCATION) return
    if (locateError && locationMode !== 'demo') {
      const msg = locateError.includes('API密钥')
        ? t('error.mapLoadFailed', language)
        : locateError.includes('demo') ||
            locateError.includes('浅草') ||
            locateError.includes('默认区域')
          ? t('error.locationFailed', language)
          : locateError
      toast.warning(msg)
    }
  }, [locateError, language, toast])

  const {
    pois: dynamicPOIs,
    address,
    loading: poisLoading,
    enriching: poisEnriching,
    refresh: refreshPOIs,
    error: poisFetchErrorKey,
  } = useDynamicPOIs(userLocation, {
    profile: userProfile,
    language,
    enabled: exploreSessionActive,
  })

  const profileSummary = useMemo(
    () => formatProfileSummary(userProfile, language),
    [userProfile, language]
  )

  const locationMode = useMemo(
    () =>
      resolveLocationMode({
        mapLocating,
        pickedCityId,
        locateError,
        lastMetaSource: locationMetaSource,
      }),
    [mapLocating, pickedCityId, locateError, locationMetaSource]
  )

  const exploreLocationLabel = useMemo(() => {
    if (pickedCityId) {
      const c = CITY_PRESETS.find((x) => x.id === pickedCityId)
      if (c) return language === 'en' ? c.nameEn : c.nameZh
    }
    const parts = [address?.city, address?.district].filter(Boolean)
    if (parts.length) return parts.join(' · ')
    if (locationMetaSource === 'gps' && userLocation) {
      return language === 'en' ? 'Your current area' : '当前位置附近'
    }
    return t('geo.tapChooseCity', language)
  }, [pickedCityId, address, language, locationMetaSource, userLocation])

  const profileTagsLine = useMemo(() => {
    const tags = (userProfile?.interests || [])
      .slice(0, 3)
      .map((id) => t(`profile.interest.${id}`, language))
      .join(language === 'en' ? ', ' : ' · ')
    return tags ? t('home.tailoredFor', language, { tags }) : ''
  }, [userProfile?.interests, language])

  const topBarCityLine = useMemo(() => {
    if (pickedCityId) {
      const c = CITY_PRESETS.find((x) => x.id === pickedCityId)
      return c ? (language === 'en' ? c.nameEn : c.nameZh) : ''
    }
    const parts = [address?.city, address?.district].filter(Boolean)
    return parts.join(' · ')
  }, [pickedCityId, address, language])

  const topBarCityPrimary = useMemo(() => {
    if (topBarCityLine) return topBarCityLine
    if (mapLocating) return t('topbar.locating', language)
    return t('geo.tapChooseCity', language)
  }, [topBarCityLine, mapLocating, language])

  const cityPickerHighlightId = useMemo(
    () =>
      pickedCityId ??
      (userLocation?.lat != null && userLocation?.lng != null
        ? nearestPresetCityId(userLocation.lat, userLocation.lng)
        : null),
    [pickedCityId, userLocation?.lat, userLocation?.lng]
  )

  const pickedCityName = useMemo(() => {
    if (!pickedCityId) return ''
    const c = CITY_PRESETS.find((x) => x.id === pickedCityId)
    return c ? (language === 'en' ? c.nameEn : c.nameZh) : ''
  }, [pickedCityId, language])

  const discoverDefaultCityId = useMemo(() => {
    const fromAddr = matchCityFromAddress(address)
    if (fromAddr) return fromAddr
    if (!pickedCityId && locationMetaSource === 'gps' && userLocation?.lat != null) {
      return nearestPresetCityId(userLocation.lat, userLocation.lng)
    }
    if (pickedCityId) return pickedCityId
    return null
  }, [address, pickedCityId, locationMetaSource, userLocation?.lat, userLocation?.lng])

  const discoverActiveCity = useMemo(() => {
    const id = discoverManualCityId || discoverDefaultCityId || CITY_PRESETS[0]?.id
    return CITY_PRESETS.find((c) => c.id === id) || CITY_PRESETS[0]
  }, [discoverManualCityId, discoverDefaultCityId])

  useEffect(() => {
    if (!detailPOI?.id) return
    if (detailPOI._detailEnriched && detailPOI._enriched) return
    let cancelled = false
    enrichPOI(detailPOI, { mode: 'detailed', profile: userProfile, language }).then((enriched) => {
      if (cancelled) return
      setDetailPOI((prev) =>
        prev?.id === detailPOI.id ? { ...prev, ...enriched, _loading: false } : prev
      )
      setNearbyPOIs((prev) =>
        prev.map((p) => (p.id === detailPOI.id ? { ...p, ...enriched, _loading: false } : p))
      )
    })
    return () => {
      cancelled = true
    }
  }, [
    detailPOI?.id,
    detailPOI?._detailEnriched,
    detailPOI?._enriched,
    userProfile?.goal,
    userProfile?.interests?.join(','),
    language,
  ])

  useEffect(() => {
    if (!detailPOI?.lat || !detailPOI?.lng) {
      setRelatedPOIs([])
      return
    }
    let cancelled = false
    searchRelatedPOIs(detailPOI, 5).then((list) => {
      if (!cancelled) setRelatedPOIs(list)
    })
    return () => {
      cancelled = true
    }
  }, [detailPOI?.id, detailPOI?.lat, detailPOI?.lng])

  useEffect(() => {
    if (!exploreSessionActive) {
      setNearbyPOIs([])
      return
    }
    if (!dynamicPOIs || dynamicPOIs.length === 0) return
    if (!userLocation) return

    const enriched = enrichPoiDistances(dynamicPOIs, userLocation, {
      locationMode,
      cityName: pickedCityName,
      language,
    })

    enriched.sort((a, b) => (a._distanceMeters ?? 0) - (b._distanceMeters ?? 0))
    setNearbyPOIs(enriched)
  }, [exploreSessionActive, dynamicPOIs, userLocation, locationMode, pickedCityName, language])

  useEffect(() => {
    if (locateError) dwellStartRef.current = {}
  }, [locateError])

  /** 只对「当前范围内最近的一个」景点计时；定位报错或仍在定位时不自动打卡 */
  useEffect(() => {
    const iv = setInterval(() => {
      if (locateErrorRef.current) return
      if (mapLocating) return
      if (!allowsProximityAlerts(locationMode, pickedCityId)) return

      const nearby = nearbyPOIsRef.current || []
      const now = Date.now()
      const RADIUS = 100
      const DWELL_MS = USE_DEMO_LOCATION ? 15000 : 45000

      const inRange = nearby.filter(
        (p) => p._distanceMeters != null && p._distanceMeters <= RADIUS
      )
      if (!inRange.length) {
        dwellStartRef.current = {}
        return
      }

      inRange.sort((a, b) => a._distanceMeters - b._distanceMeters)
      const nearest = inRange[0]

      for (const id of Object.keys(dwellStartRef.current)) {
        if (String(id) !== String(nearest.id)) delete dwellStartRef.current[id]
      }
      if (!dwellStartRef.current[nearest.id]) {
        dwellStartRef.current[nearest.id] = now
      }

      const t0 = dwellStartRef.current[nearest.id]
      if (!t0 || now - t0 < DWELL_MS) return

      const nearestId = nearest.id
      delete dwellStartRef.current[nearest.id]

      let checkedName = null
      setVisitedItems((prev) => {
        if (prev.some((v) => String(v.id) === String(nearestId))) return prev
        checkedName = nearest.name
        return [...prev, { ...nearest, visitedAt: new Date().toISOString() }]
      })
      if (checkedName && !USE_DEMO_LOCATION) {
        notifiedNearbyRef.current.add(nearestId)
        showPlaceAlert('arrived', nearest)
      }
    }, 3000)
    return () => clearInterval(iv)
  }, [language, showPlaceAlert, mapLocating, locationMode, pickedCityId])

  const handleLaunchComplete = useCallback(() => setShowLaunch(false), [])

  const handleSelectPOI = useCallback(
    (poi) => {
      navigate(poiDetailPath(poi))
    },
    [navigate]
  )

  const handleBack = useCallback(() => {
    if (window.history.length > 1) navigate(-1)
    else navigate('/')
  }, [navigate])

  const handleToggleSave = useCallback((poi) => {
    setSavedItems((prev) => {
      const exists = prev.find((s) => s.id === poi.id)
      if (exists) return prev.filter((s) => s.id !== poi.id)
      return [...prev, poi]
    })
  }, [])

  const isSaved = useCallback((poi) => savedItems.some(s => s.id === poi.id), [savedItems])

  const handlePickCity = useCallback(
    (city) => {
      setDiscoverManualCityId(city.id)
      setPickedCityId(city.id)
      applyCity(city)
      toast.success(language === 'en' ? `Showing ${city.nameEn}` : `已切换到${city.nameZh}`)
    },
    [applyCity, language, toast]
  )

  const handleRelocate = useCallback(() => {
    setPickedCityId(null)
    setDiscoverManualCityId(null)
    runGps()
  }, [runGps])

  const handleExploreLaunch = useCallback(() => {
    if (exploreSessionActive) {
      setExploreSessionActive(false)
      sessionStorage.removeItem('tw_explore_session')
      setPlaceAlert(null)
      setNearbySheetOpen(false)
      setNearbyPOIs([])
      return
    }

    setExploreSessionActive(true)
    sessionStorage.setItem('tw_explore_session', '1')
    setPlaceAlert(null)
    refreshPOIs()
  }, [exploreSessionActive, refreshPOIs])

  const handleOpenExplored = useCallback(() => {
    navigate('/saved?filter=visited')
  }, [navigate])

  const handleOpenSaved = useCallback(() => {
    navigate('/saved')
  }, [navigate])

  const handleOpenFootprints = useCallback(() => {
    navigate('/footprints')
  }, [navigate])

  const handleClearAllOffline = useCallback(() => {
    setConfirmClearOpen(true)
  }, [])

  const executeClearAllOffline = useCallback(() => {
    clearAllData()
    setSavedItems([])
    setVisitedItems([])
    setNearbyPOIs([])
    setDetailPOI(null)
    setConfirmClearOpen(false)
    navigate('/me')
    toast.success(language === 'en' ? 'Local data cleared' : '已清除本地数据')
  }, [language, navigate, toast])

  const cycleTheme = useCallback(() => {
    setThemeMode((m) => (m === 'light' ? 'dark' : m === 'dark' ? 'system' : 'light'))
  }, [])

  useEffect(() => {
    saveSavedPOIs(savedItems)
  }, [savedItems])

  useEffect(() => {
    saveVisitedPOIs(visitedItems)
  }, [visitedItems])

  useEffect(() => {
    saveUserPreferences({ language, themeMode, notificationsEnabled })
  }, [language, themeMode, notificationsEnabled])

  const handleNavigate = useCallback(
    (poi) => {
      if (!openExternalMapNavigation(poi, language)) {
        toast.warning(language === 'en' ? 'Could not open maps' : '无法打开地图应用')
      }
    },
    [language, toast]
  )

  const handleSpotlightView = useCallback(
    (poi) => {
      dismissPlaceAlert()
      navigate(poiDetailPath(poi))
    },
    [dismissPlaceAlert, navigate]
  )

  const handleSpotlightNavigate = useCallback(
    (poi) => {
      dismissPlaceAlert()
      handleNavigate(poi)
    },
    [dismissPlaceAlert, handleNavigate]
  )

  const handleRefresh = useCallback(async () => {
    refreshPOIs()
  }, [refreshPOIs])

  const handleShare = useCallback((poi) => {
    setSharePOI(poi)
    setShowShare(true)
  }, [])

  const handleSearchSelectPOI = useCallback(
    (poi) => {
      setShowSearch(false)
      navigate(poiDetailPath(poi))
    },
    [navigate]
  )

  const handleProfileComplete = useCallback(
    (partial) => {
      const next = saveUserProfile(partial)
      setUserProfile(next)
      setShowProfileSheet(false)
      setShowProfileEditor(false)
      clearEnrichCaches()
      refreshPOIs()
      toast.info(t('profile.savedToast', language))
    },
    [refreshPOIs, language, toast]
  )

  const handleProfileSkip = useCallback(() => {
    saveUserProfile({ goal: 'learn', interests: ['history'] })
    setShowProfileSheet(false)
    setShowProfileEditor(false)
  }, [])

  const handleNavigateExternal = useCallback(
    (poi) => {
      const ok = openExternalMapNavigation(poi, language)
      if (!ok) toast.warning(language === 'en' ? 'Could not open maps' : '无法打开地图应用')
    },
    [language, toast]
  )

  if (showLaunch) {
    return <LaunchScreen onComplete={handleLaunchComplete} language={language} />
  }

  if (!authBootstrapped) {
    return (
      <div className="login-gate-boot" role="status" aria-live="polite">
        <div className="loading-spinner-sm" />
      </div>
    )
  }

  if (!authReady) {
    return (
      <LoginGate
        language={language}
        onLoggedIn={handleAuthLoggedIn}
        toast={toast}
      />
    )
  }

  if (!consentReady) {
    return (
      <>
        <ConsentGate
          language={language}
          onShowPrivacy={() => setShowPrivacy(true)}
          onShowTerms={() => setShowTerms(true)}
          onAccepted={() => setConsentReady(true)}
        />
        {showPrivacy && (
          <Privacy language={language} onClose={() => setShowPrivacy(false)} />
        )}
        {showTerms && (
          <Terms language={language} onClose={() => setShowTerms(false)} />
        )}
      </>
    )
  }

  const isDetail = !!detailPOI

  return (
    <div className="timewalker-shell">
      <div className="timewalker-phone">
      {!online && (
        <div
          role="status"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10001,
            padding: '8px 12px',
            paddingTop: 'max(8px, env(safe-area-inset-top))',
            textAlign: 'center',
            fontSize: 11,
            background: '#fff3cd',
            color: '#664',
            borderBottom: '0.5px solid rgba(0,0,0,0.06)',
          }}
        >
          {t('network.offline', language)}
        </div>
      )}
      {!isDetail && !isSubPage && (
        <InkHeader
          language={language}
          showSearch={currentTab === 'explore' || currentTab === 'discover'}
          onSearch={() => setShowSearch(true)}
          cityLabel={
            currentTab === 'discover' && discoverActiveCity
              ? cityDisplayName(discoverActiveCity, language)
              : null
          }
          onCityClick={
            currentTab === 'discover' ? () => setDiscoverCityPickerOpen(true) : undefined
          }
        />
      )}

      <div className="app-body">
        {isDetail ? (
          <DetailView
            poi={detailPOI}
            onBack={handleBack}
            onToggleSave={handleToggleSave}
            isSaved={isSaved(detailPOI)}
            language={language}
            onShare={handleShare}
            onNavigateExternal={() => handleNavigateExternal(detailPOI)}
            relatedPOIs={relatedPOIs}
            onSelectRelated={handleSelectPOI}
          />
        ) : currentTab === 'explore' ? (
          <ExploreHome
            key="tab-explore"
            language={language}
            loading={poisLoading}
            locating={mapLocating}
            locateError={locateError}
            sessionActive={exploreSessionActive}
            nearbyPOIs={nearbyPOIs}
            onLaunch={handleExploreLaunch}
            onOpenCity={() => navigate('/discover')}
            onRelocate={handleRelocate}
            onSelectPOI={handleSelectPOI}
          />
        ) : currentTab === 'discover' ? (
          <DiscoverTab
            key="tab-discover"
            language={language}
            defaultCityId={discoverDefaultCityId}
            manualCityId={discoverManualCityId}
            userProfile={userProfile}
            onSelectCity={handlePickCity}
            onSelectPOI={handleSelectPOI}
            cityPickerOpen={discoverCityPickerOpen}
            onCloseCityPicker={() => setDiscoverCityPickerOpen(false)}
          />
        ) : location.pathname.startsWith('/footprints') ? (
          <CityFootprintsView
            visitedItems={visitedItems}
            onBack={() => navigate('/me')}
            language={language}
          />
        ) : currentTab === 'saved' ? (
          savedPageFilter === 'visited' ? (
            <VisitedTracesView
              visitedItems={visitedItems}
              onSelectPOI={handleSelectPOI}
              onBack={() => navigate('/me')}
              language={language}
            />
          ) : (
            <YacangView
              savedItems={savedItems}
              visitedItems={visitedItems}
              onSelectPOI={handleSelectPOI}
              onBack={() => navigate('/me')}
              language={language}
            />
          )
        ) : (
          <MeView
            key="tab-me"
            visitedCount={visitedItems.length}
            savedCount={savedItems.length}
            language={language}
            onLanguageChange={setLanguage}
            visitedItems={visitedItems}
            onShowPrivacy={() => setShowPrivacy(true)}
            onShowTerms={() => setShowTerms(true)}
            feedbackMailto={import.meta.env.VITE_FEEDBACK_MAILTO || 'mailto:'}
            icpNumber={import.meta.env.VITE_ICP_NUMBER || ''}
            themeMode={themeMode}
            onThemeCycle={cycleTheme}
            notificationsEnabled={notificationsEnabled}
            onNotificationsToggle={setNotificationsEnabled}
            toast={toast}
            onClearAllOffline={handleClearAllOffline}
            onEditProfile={() => setShowProfileEditor(true)}
            profileSummary={profileSummary}
            onSelectPOI={handleSelectPOI}
            onOpenExplored={handleOpenExplored}
            onOpenSaved={handleOpenSaved}
            onOpenFootprints={handleOpenFootprints}
            authSession={authSession}
            onLogout={handleLogout}
            onDeleteAccount={() => setConfirmDeleteAccountOpen(true)}
          />
        )}
      </div>

      {!isDetail && <InkBottomNav currentTab={currentTab === 'saved' ? 'me' : currentTab} language={language} />}

      <SearchDrawer
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
        onSelectPOI={handleSearchSelectPOI}
        userLocation={userLocation}
        language={language}
      />

      <ProfileSheet
        open={showProfileSheet || showProfileEditor}
        language={language}
        initialProfile={userProfile}
        onComplete={handleProfileComplete}
        onSkip={handleProfileSkip}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        language={language}
        title={language === 'en' ? 'Clear all data?' : '清除全部数据？'}
        message={t('me.clearConfirm', language)}
        danger
        onConfirm={executeClearAllOffline}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={confirmDeleteAccountOpen}
        language={language}
        title={t('auth.deleteAccountTitle', language)}
        message={t('auth.deleteAccountConfirm', language)}
        danger
        onConfirm={executeDeleteAccount}
        onCancel={() => setConfirmDeleteAccountOpen(false)}
      />

      <NearbySheet
        open={nearbySheetOpen}
        onClose={() => setNearbySheetOpen(false)}
        nearbyPOIs={nearbyPOIs}
        onSelectPOI={(poi) => {
          setNearbySheetOpen(false)
          handleSelectPOI(poi)
        }}
        onNavigate={handleNavigate}
        loading={poisLoading}
        enriching={poisEnriching}
        language={language}
        visitedItems={visitedItems}
        poisFetchErrorKey={poisFetchErrorKey}
        onOpenCityPicker={() => {
          setNearbySheetOpen(false)
          navigate('/discover')
        }}
      />

      <PlaceSpotlight
        alert={placeAlert}
        language={language}
        onDismiss={dismissPlaceAlert}
        onView={handleSpotlightView}
        onNavigate={handleSpotlightNavigate}
      />

      <ShareDrawer
        isOpen={showShare}
        onClose={() => {
          setShowShare(false)
          setSharePOI(null)
        }}
        poi={sharePOI}
        language={language}
      />

      {showPrivacy && (
        <Privacy language={language} onClose={() => setShowPrivacy(false)} />
      )}

      {showTerms && (
        <Terms language={language} onClose={() => setShowTerms(false)} />
      )}
    </div>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <UpdatePrompt />
        <TimeWalkerApp />
      </BrowserRouter>
    </ToastProvider>
  )
}
