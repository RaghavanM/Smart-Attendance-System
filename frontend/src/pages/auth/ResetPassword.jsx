import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { authAPI } from '../../services/api'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await authAPI.passwordResetConfirm({
        uid: params.get('uid'),
        token: params.get('token'),
        new_password: password,
      })
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.detail || 'Reset failed.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <form onSubmit={handleSubmit} className="w-full max-w-md glass-card p-8">
        <h2 className="font-display text-2xl font-bold">Set New Password</h2>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        <input type="password" className="input-field mt-4" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn-primary w-full mt-4">Reset Password</button>
        <Link to="/login" className="block text-center mt-4 text-sm text-brand-600">Back to login</Link>
      </form>
    </div>
  )
}
