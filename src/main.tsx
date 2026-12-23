import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/bodoni-moda/index.css'
import '@fontsource-variable/bodoni-moda/wght-italic.css'
import '@fontsource-variable/hanken-grotesk/index.css'
import '@fontsource/amiri/arabic-400.css'
import './styles.css'
import App from './App'
import { initStore } from './lib/store'
import { UIProvider } from './ui/kit'

const root = createRoot(document.getElementById('root')!)
initStore().then(
  () => root.render(<StrictMode><HashRouter><UIProvider><App /></UIProvider></HashRouter></StrictMode>),
  () => root.render(
    <main className="mx-auto max-w-xl p-10"><h1>The journal could not open</h1><p className="mt-4">This browser is not allowing local storage. If you are in a private window, open the journal in a normal one. If another tab has an older version open, close it and reload.</p><button className="btn btn-primary mt-6" onClick={() => location.reload()}>Try again</button></main>,
  ),
)
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => { void navigator.serviceWorker.register('./sw.js').catch(() => {}) })
