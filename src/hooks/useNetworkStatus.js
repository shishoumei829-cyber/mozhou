import { useState, useEffect } from 'react'
import { useToast } from '../components/Toast.jsx'
import { t } from '../services/i18n.js'

export default function useNetworkStatus(language = 'zh') {
  const toast = useToast()
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true)
      toast.info(t('network.online', language))
    }
    const handleOffline = () => {
      setOnline(false)
      toast.warning(t('network.offline', language))
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [toast, language])

  return online
}
