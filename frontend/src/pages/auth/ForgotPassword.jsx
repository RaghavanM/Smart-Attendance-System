import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { authAPI } from '../../services/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await authAPI.passwordReset(email)
      setSent(true)
    } catch (err) {
      setError(err.response?.data?.email?.[0] || 'Failed to send reset email.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-brand-50">
      <form onSubmit={handleSubmit} className="w-full max-w-md glass-card p-8">
        <Link to="/login" className="text-brand-600 text-sm mb-4 block">← Back to login</Link>
        <h2 className="font-display text-2xl font-bold text-brand-900">Reset Password</h2>
        {sent ? (
          <p className="mt-4 text-emerald-600">If an account exists, a reset link has been sent to your email.</p>
        ) : (
          <>
            <p className="text-slate-500 mt-2 mb-6">Enter your email to receive a reset link</p>
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            <input type="email" className="input-field mb-4" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button type="submit" className="btn-primary w-full"><Mail size={18} /> Send Reset Link</button>
          </>
        )}
      </form>
    </div>
  )
}
