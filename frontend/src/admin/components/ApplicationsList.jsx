import { useEffect, useState } from 'react'
import { Loader2, CircleCheck, CircleX, ImageOff, ArrowRight, Phone } from 'lucide-react'
import { api } from '../lib/api'
import { formatPrice } from '../../lib/format'

const TABS = ['pending', 'approved', 'rejected']

export default function ApplicationsList({ onConvertToListing }) {
  const [tab, setTab] = useState('pending')
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const load = () => {
    setLoading(true)
    api
      .get(`/applications?status=${tab}`)
      .then(({ applications }) => setApplications(applications))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [tab])

  const updateStatus = async (application, status) => {
    setUpdatingId(application.id)
    try {
      await api.patch(`/applications/${application.id}`, { status })
      setApplications((prev) => prev.filter((a) => a.id !== application.id))
    } catch (err) {
      alert(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div>
      <h1 className="text-xl font-extrabold text-ink">Seller Applications</h1>
      <p className="text-sm text-slate-500">People asking Mutech Store to sell their device on commission.</p>

      <div className="mt-4 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-1.5 text-sm font-semibold capitalize transition ${
              tab === t ? 'bg-cobalt-900 text-white' : 'bg-white text-slate-500 border border-slate-200 hover:border-cobalt-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-cobalt-300" /></div>
        ) : error ? (
          <p className="text-sm text-red-600">{error}</p>
        ) : applications.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">
            No {tab} applications.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {applications.map((app) => (
              <div key={app.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                  {app.referencePhotoUrl ? (
                    <img src={app.referencePhotoUrl} alt={app.deviceName} className="h-full w-full object-cover" />
                  ) : (
                    <ImageOff className="h-5 w-5 text-slate-300" />
                  )}
                </div>

                <div className="flex-1">
                  <p className="font-bold text-ink">{app.deviceName}</p>
                  <p className="text-xs text-slate-500">
                    {app.fullName} · <Phone className="inline h-3 w-3" /> {app.phone}
                    {app.location && ` · ${app.location}`}
                  </p>
                  {app.description && <p className="mt-1 text-xs text-slate-500">{app.description}</p>}
                  <p className="mt-1 text-sm font-semibold text-cobalt-700">
                    {app.condition || 'Condition n/a'}
                    {app.askingPrice ? ` — asking ${formatPrice(app.askingPrice)}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  {tab === 'pending' && (
                    <>
                      <button
                        onClick={() => updateStatus(app, 'approved')}
                        disabled={updatingId === app.id}
                        className="flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                      >
                        <CircleCheck className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => updateStatus(app, 'rejected')}
                        disabled={updatingId === app.id}
                        className="flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        <CircleX className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {tab === 'approved' && (
                    <button
                      onClick={() => onConvertToListing(app)}
                      className="flex items-center gap-1.5 rounded-md bg-cobalt-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-cobalt-900"
                    >
                      Create Listing <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
