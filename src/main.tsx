import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { StoreProvider } from './store.tsx'
import './index.css'

const APP_ROOTS = new Set(['login', 'register', 'experiments', 'stations', 'workflows', 'projects', 'users', 'console'])

function routerBasename() {
  const first = window.location.pathname.split('/').filter(Boolean)[0]
  if (!first || APP_ROOTS.has(first)) return '/'
  return `/${first}`
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={routerBasename()}>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
)
