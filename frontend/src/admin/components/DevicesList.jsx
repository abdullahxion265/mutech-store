import { useEffect, useState } from 'react'
import { Pencil, Trash2, Plus, Loader2, ImageOff, Star } from 'lucide-react'
import { api } from '../lib/api'
import { formatPrice } from '../../lib/format'

export default function DevicesList({ onCreateNew, onEdit }) {
  const [devices, setDevices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const load = () => {
    setLoading(true)
    api
      .get('/devices')
      .then(({ devices }) => setDevices(devices))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (device) => {
    if (!confirm(`Delete "${device.name}"? This can't be undone.`)) return
    setDeletingId(device.id)
    try {
      await api.delete(`/devices/${device.id}`)
      setDevices((prev) => prev.filter((d) => d.id !== device.id))
    } catch (err) {
      alert(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-ink">Devices</h1>
          <p className="text-sm text-slate-500">{devices.length} total listings</p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="flex items-center gap-1.5 rounded-md bg-cobalt-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-cobalt-900"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add Device
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-cobalt-300" /></div>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-3">Device</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Condition</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Photos</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {devices.map((device) => (
                <tr key={device.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-semibold text-ink">
                      {device.featured && <Star className="h-3.5 w-3.5 shrink-0 fill-cobalt-700 text-cobalt-700" />}
                      <span className="line-clamp-1">{device.name}</span>
                    </div>
                    <span className="text-xs text-slate-400">{device.location}</span>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600">{device.category}</td>
                  <td className="px-4 py-3 text-slate-600">{device.condition}</td>
                  <td className="px-4 py-3 font-semibold text-ink">{formatPrice(device.price)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-md px-2 py-1 text-xs font-semibold ${
                      device.status === 'available' ? 'bg-emerald-50 text-emerald-700'
                      : device.status === 'pending' ? 'bg-amber-50 text-amber-700'
                      : 'bg-slate-100 text-slate-500'
                    }`}>
                      {device.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {device.photos.length === 0 ? (
                      <span className="flex items-center gap-1 text-cobalt-700"><ImageOff className="h-3.5 w-3.5" /> None</span>
                    ) : (
                      `${device.photos.length}/6`
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => onEdit(device)} aria-label="Edit" className="flex h-8 w-8 items-center justify-center rounded-lg text-cobalt-600 hover:bg-slate-100">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(device)}
                        disabled={deletingId === device.id}
                        aria-label="Delete"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === device.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
