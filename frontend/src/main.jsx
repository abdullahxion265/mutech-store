import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { BookmarksProvider } from './context/BookmarksContext.jsx'
import AdminApp from './admin/AdminApp.jsx'
import { AdminAuthProvider } from './admin/context/AdminAuthContext.jsx'

// No router dependency needed for a single split: /admin renders the internal
// tool, everything else renders the storefront. The admin app has its own
// state-based view switching internally (devices / device-form / applications),
// so this is the only path-based decision the whole project needs.
const isAdminRoute = window.location.pathname.startsWith('/admin')

function Root() {
  if (isAdminRoute) {
    return (
      <AdminAuthProvider>
        <AdminApp />
      </AdminAuthProvider>
    )
  }

  return (
    <AuthProvider>
      <BookmarksProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </BookmarksProvider>
    </AuthProvider>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
