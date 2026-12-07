import { useState } from 'react'
import { Loader2, Plus, X, Save, TriangleAlert } from 'lucide-react'
import PhotoSlotUploader from './PhotoSlotUploader'
import { PHOTO_SLOTS, REQUIRED_SLOTS } from '../constants/photoSlots'
import { CATEGORIES, CONDITIONS, STATUSES } from '../constants/options'
import { api } from '../lib/api'

const emptyForm = {
  name: '',
  category: 'laptops',
  condition: 'New',
  price: '',
  originalPrice: '',
  location: '',
  description: '',
  rating: '4.5',
  reviews: '0',
  ownership: 'own',
  status: 'available',
  featured: false,
}

export default function DeviceForm({ device, prefill, onSaved, onCancel }) {
  const isEditing = Boolean(device)

  const [form, setForm] = useState(() => {
    if (device) {
      return {
        name: device.name, category: device.category, condition: device.condition,
        price: String(device.price), originalPrice: device.originalPrice ? String(device.originalPrice) : '',
        location: device.location, description: device.description || '',
        rating: String(device.rating), reviews: String(device.reviews),
        ownership: device.ownership, status: device.status, featured: device.featured,
      }
    }
    if (prefill) {
      return {
        ...emptyForm,
        name: prefill.deviceName || '',
        category: prefill.category || 'laptops',
        condition: prefill.condition || 'New',
        price: prefill.askingPrice ? String(prefill.askingPrice) : '',
        location: prefill.location || '',
        description: prefill.description || '',
        ownership: 'consignment',
      }
    }
    return emptyForm
  })

  const [specs, setSpecs] = useState(device?.specs?.length ? device.specs : [''])
  const [photoFiles, setPhotoFiles] = useState({})
  const existingPhotoUrls = Object.fromEntries((device?.photos ?? []).map((p) => [p.slot, p.url]))

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const update = (field) => (e) => {
    const value = field === 'featured' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
  }

  const updateSpec = (i, value) => setSpecs((s) => s.map((item, idx) => (idx === i ? value : item)))
  const addSpec = () => setSpecs((s) => [...s, ''])
  const removeSpec = (i) => setSpecs((s) => s.filter((_, idx) => idx !== i))

  const missingRequiredSlots = REQUIRED_SLOTS.filter(
    (slot) => !photoFiles[slot] && !existingPhotoUrls[slot]
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!isEditing && missingRequiredSlots.length > 0) {
      setError('Please add all three required photos before creating the listing.')
      return
    }

    setSubmitting(true)
    try {
      const body = new FormData()
      Object.entries(form).forEach(([key, value]) => body.append(key, value))
      body.append('specs', JSON.stringify(specs.map((s) => s.trim()).filter(Boolean)))

      PHOTO_SLOTS.forEach(({ slot, field }) => {
        if (photoFiles[slot]) body.append(field, photoFiles[slot])
      })

      if (isEditing) {
        await api.put(`/devices/${device.id}`, body, { isMultipart: true })
      } else {
        await api.post('/devices', body, { isMultipart: true })
      }
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 pb-10">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Device name</label>
          <input
            required value={form.name} onChange={update('name')}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Category</label>
          <select value={form.category} onChange={update('category')} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm">
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Condition</label>
          <select value={form.condition} onChange={update('condition')} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm">
            {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Price (MWK)</label>
          <input
            type="number" min="0" required value={form.price} onChange={update('price')}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Original price (MWK) — optional, shows a discount</label>
          <input
            type="number" min="0" value={form.originalPrice} onChange={update('originalPrice')}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Location</label>
          <input
            required placeholder="e.g. Machinjiri, Blantyre" value={form.location} onChange={update('location')}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Description</label>
          <textarea
            rows={3} value={form.description} onChange={update('description')}
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Specs</label>
          <div className="flex flex-col gap-2">
            {specs.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={s} onChange={(e) => updateSpec(i, e.target.value)}
                  placeholder="e.g. M3 Pro chip, 18GB RAM"
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-cobalt-300"
                />
                {specs.length > 1 && (
                  <button type="button" onClick={() => removeSpec(i)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addSpec} className="flex items-center gap-1.5 self-start text-xs font-semibold text-cobalt-600 hover:text-ink">
              <Plus className="h-3.5 w-3.5" /> Add spec line
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Rating (1-5)</label>
          <input
            type="number" min="1" max="5" step="0.1" value={form.rating} onChange={update('rating')}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Review count</label>
          <input
            type="number" min="0" value={form.reviews} onChange={update('reviews')}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Ownership</label>
          <select value={form.ownership} onChange={update('ownership')} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm">
            <option value="own">Mutech-owned</option>
            <option value="consignment">Consignment (commission sale)</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-cobalt-700">Status</label>
          <select value={form.status} onChange={update('status')} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm">
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" checked={form.featured} onChange={update('featured')} className="h-4 w-4 rounded border-slate-300" />
          <span className="text-sm text-cobalt-700">Feature this device (shows first, eligible for the homepage hero)</span>
        </label>
      </div>

      <div>
        <h3 className="text-sm font-bold text-ink">Photos</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Slots 1-3 are required before a new listing can be created. 4-6 are optional extra detail.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PHOTO_SLOTS.map((slotDef) => (
            <PhotoSlotUploader
              key={slotDef.slot}
              slotDef={slotDef}
              file={photoFiles[slotDef.slot]}
              existingUrl={existingPhotoUrls[slotDef.slot]}
              onChange={(file) => setPhotoFiles((p) => ({ ...p, [slotDef.slot]: file }))}
            />
          ))}
        </div>
        {isEditing && missingRequiredSlots.length > 0 && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-cobalt-700">
            <TriangleAlert className="h-3.5 w-3.5" />
            This listing is still missing {missingRequiredSlots.length} required photo(s) from before.
          </p>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit" disabled={submitting}
          className="flex items-center gap-2 rounded-md bg-cobalt-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-cobalt-800 disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isEditing ? 'Save Changes' : 'Create Listing'}
        </button>
        <button type="button" onClick={onCancel} className="text-sm font-semibold text-slate-500 hover:text-ink">
          Cancel
        </button>
      </div>
    </form>
  )
}
