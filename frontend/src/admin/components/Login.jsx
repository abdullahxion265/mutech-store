import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'
import Logo from '../../components/Logo'
import CircuitBackground from '../../components/CircuitBackground'

export default function Login() {
  const { login } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cobalt-800 px-4">
      <CircuitBackground className="text-cobalt-300/25" />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-7 shadow-2xl">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>
        <h1 className="mt-5 text-center text-base font-bold text-ink">Admin sign in</h1>
        <p className="mt-1.5 text-center text-sm text-slate-500">
          Sign in to manage listings and seller applications.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-cobalt-300"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 flex items-center justify-center gap-2 rounded-md bg-cobalt-900 py-2.5 text-sm font-bold text-white transition hover:bg-cobalt-800 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Admin accounts are created directly in the database — there's no self-registration here.
        </p>
      </div>
    </div>
  )
}
