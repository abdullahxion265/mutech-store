import { useState } from 'react'
import { Loader2, CircleCheck, ImagePlus, Store } from 'lucide-react'
import Modal from './Modal'
import { categories } from '../data/categories'
import { api } from '../lib/api'

const CONDITIONS = ['New', 'Refurbished', 'Secondhand']

const initialForm = {
  fullName: '',
  phone: '',
  deviceName: '',
  category: '',
  condition: '',
  askingPrice: '',
  location: '',
  description: '',
}

export default function SellApplicationModal({ open, onClose }) {
  const [form, setForm] = useState(initialForm)
  const [photo, setPhoto] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleClose = () => {
    onClose()
    // Reset after the close animation has time to finish
    setTimeout(() => {
      setForm(initialForm)
      setPhoto(null)
      setSubmitted(false)
      setError('')
    }, 300)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const body = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (value) body.append(key, value)
      })
      if (photo) body.append('reference_photo', photo)

      await api.post('/applications', body, { isMultipart: true })
      setSubmitted(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={handleClose} maxWidth="max-w-md" ariaLabel="Apply to sell your device">
      <div className="p-6 sm:p-7">
        {submitted ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-emerald-50">
              <CircleCheck className="h-6 w-6 text-emerald-600" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-ink">Application received</h2>
            <p className="mt-1.5 max-w-[32ch] text-sm text-slate-500">
              We'll review your device and reach out on WhatsApp if it's a fit for Mutech Store.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 rounded-md bg-cobalt-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-cobalt-800"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-cobalt-50">
              <Store className="h-5 w-5 text-cobalt-700" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-ink">Sell Your Device With Us</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              We list it, handle the sale, and take a commission — no account needed, just tell us
              about the device and we'll be in touch.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text" required placeholder="Your full name" value={form.fullName} onChange={update('fullName')}
                  className="col-span-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300 sm:col-span-1"
                />
                <input
                  type="tel" required placeholder="Phone number" value={form.phone} onChange={update('phone')}
                  className="col-span-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300 sm:col-span-1"
                />
              </div>

              <input
                type="text" required placeholder={'Device name (e.g. MacBook Pro 13" 2019)'}
                value={form.deviceName} onChange={update('deviceName')}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.category} onChange={update('category')}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-ink focus:border-cobalt-300"
                >
                  <option value="">Category</option>
                  {categories.filter((c) => c.id !== 'all' && c.id !== 'refurbished').map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
                <select
                  value={form.condition} onChange={update('condition')}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-ink focus:border-cobalt-300"
                >
                  <option value="">Condition</option>
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number" min="0" placeholder="Asking price (MWK)" value={form.askingPrice} onChange={update('askingPrice')}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
                />
                <input
                  type="text" placeholder="Location" value={form.location} onChange={update('location')}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
                />
              </div>

              <textarea
                rows={3} placeholder="Anything else worth knowing? (condition details, accessories included, etc.)"
                value={form.description} onChange={update('description')}
                className="resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
              />

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-2.5 text-sm text-slate-500 transition hover:border-cobalt-300 hover:text-cobalt-700">
                <ImagePlus className="h-4 w-4 shrink-0" />
                {photo ? photo.name : 'Attach a reference photo (optional)'}
                <input
                  type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
              </label>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 flex items-center justify-center gap-2 rounded-md bg-cobalt-800 py-3 text-sm font-bold text-white transition hover:bg-cobalt-900 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Application
              </button>
            </form>
          </>
        )}
      </div>
    </Modal>
  )
}
