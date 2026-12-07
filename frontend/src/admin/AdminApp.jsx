import { useState } from 'react'
import { useAdminAuth } from './context/AdminAuthContext'
import Login from './components/Login'
import DashboardShell from './components/DashboardShell'
import DevicesList from './components/DevicesList'
import DeviceForm from './components/DeviceForm'
import ApplicationsList from './components/ApplicationsList'

export default function App() {
  const { isAuthenticated } = useAdminAuth()
  const [view, setView] = useState('devices') // 'devices' | 'device-form' | 'applications'
  const [editingDevice, setEditingDevice] = useState(null)
  const [prefill, setPrefill] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  if (!isAuthenticated) return <Login />

  const goToDevices = () => {
    setEditingDevice(null)
    setPrefill(null)
    setView('devices')
    setRefreshKey((k) => k + 1)
  }

  return (
    <DashboardShell view={view === 'device-form' ? 'devices' : view} onNavigate={setView}>
      {view === 'devices' && (
        <DevicesList
          key={refreshKey}
          onCreateNew={() => { setEditingDevice(null); setPrefill(null); setView('device-form') }}
          onEdit={(device) => { setEditingDevice(device); setView('device-form') }}
        />
      )}

      {view === 'device-form' && (
        <div>
          <button onClick={goToDevices} className="mb-4 text-sm font-semibold text-slate-500 hover:text-ink">
            ← Back to devices
          </button>
          <h1 className="mb-5 text-xl font-extrabold text-ink">
            {editingDevice ? 'Edit Device' : 'New Device Listing'}
          </h1>
          <DeviceForm
            device={editingDevice}
            prefill={prefill}
            onSaved={goToDevices}
            onCancel={goToDevices}
          />
        </div>
      )}

      {view === 'applications' && (
        <ApplicationsList
          onConvertToListing={(application) => {
            setPrefill(application)
            setEditingDevice(null)
            setView('device-form')
          }}
        />
      )}
    </DashboardShell>
  )
}
