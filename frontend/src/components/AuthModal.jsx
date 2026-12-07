import { useState } from 'react'
import { Heart, Loader2 } from 'lucide-react'
import Modal from './Modal'
import { useAuth } from '../context/AuthContext'

export default function AuthModal({ open, onClose, onSuccess }) {
  const { login, signup } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        await signup(form.name, form.email, form.password)
      }
      onSuccess?.()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} ariaLabel="Sign in or create an account" maxWidth="max-w-sm">
      <div className="p-6 sm:p-7">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-cobalt-50">
          <Heart className="h-5 w-5 text-cobalt-700" />
        </div>
        <h2 className="mt-4 text-center text-lg font-extrabold text-ink">
          {mode === 'login' ? 'Sign in to save items' : 'Create an account to save items'}
        </h2>
        <p className="mt-1.5 text-center text-sm text-slate-500">
          An account is only needed for bookmarking — browsing and enquiries don't require one.
        </p>

        <div className="mt-6 flex rounded-md bg-slate-100 p-1 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-md py-2 transition ${mode === 'login' ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`flex-1 rounded-md py-2 transition ${mode === 'signup' ? 'bg-white text-ink shadow-sm' : 'text-slate-500'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
          {mode === 'signup' && (
            <input
              type="text"
              required
              placeholder="Full name"
              value={form.name}
              onChange={update('name')}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email address"
            value={form.email}
            onChange={update('email')}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password"
            value={form.password}
            onChange={update('password')}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 flex items-center justify-center gap-2 rounded-md bg-cobalt-900 py-2.5 text-sm font-bold text-white transition hover:bg-cobalt-800 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </Modal>
  )
}
