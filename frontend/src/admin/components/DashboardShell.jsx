import { useEffect, useState } from 'react'
import { Package, ClipboardList, LogOut } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'
import { api } from '../lib/api'
import Logo from '../../components/Logo'

const NAV = [
  { id: 'devices', label: 'Devices', icon: Package },
  { id: 'applications', label: 'Applications', icon: ClipboardList },
]

export default function DashboardShell({ view, onNavigate, children }) {
  const { admin, logout } = useAdminAuth()
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    api
      .get('/applications?status=pending')
      .then(({ applications }) => setPendingCount(applications.length))
      .catch(() => {})
  }, [view]) // refetch whenever the admin switches views — cheap, and keeps this from going stale after an approve/reject

  return (
    <div className="min-h-screen bg-cobalt-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <span className="flex items-center gap-3">
            <Logo size="sm" />
            <span className="border-l border-slate-200 pl-3 text-sm font-semibold text-slate-500">Admin</span>
          </span>

          <nav className="flex flex-1 gap-1">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  view === id ? 'bg-cobalt-50 text-ink' : 'text-slate-500 hover:bg-cobalt-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
                {id === 'applications' && pendingCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-md bg-cobalt-800 px-1.5 text-[11px] font-bold text-white">
                    {pendingCount > 99 ? '99+' : pendingCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <span className="hidden text-sm text-slate-500 sm:inline">{admin?.name}</span>
          <button
            onClick={logout}
            aria-label="Log out"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  )
}
