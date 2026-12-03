import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App as NativeApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import './i18n'
import './styles.css'
import App from './App'

// Offline support for the web/PWA build. Inside the Android app the files are already local.
if (!Capacitor.isNativePlatform()) registerSW({ immediate: true })

// Android back button: go back through the app's screens; on the first screen, close the app.
// Without a listener Capacitor just closes the app.
if (Capacitor.isNativePlatform()) {
  void NativeApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) window.history.back()
    else void NativeApp.exitApp()
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
