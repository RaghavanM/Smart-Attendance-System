import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardPath } from '../../utils/helpers'

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.username, form.password)
      navigate(getDashboardPath(user.role))
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-800 via-brand-700 to-emerald-600 p-12 flex-col justify-between text-white">
        <div>
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center font-bold text-xl mb-8">SA</div>
          <h1 className="font-display text-4xl font-bold leading-tight">Welcome Back</h1>
          <p className="mt-4 text-brand-100 text-lg">Sign in to manage attendance with AI-powered tools.</p>
        </div>
        <div className="space-y-3 text-sm text-brand-100">
          <p>Demo: admin / admin123</p>
          <p>Faculty: faculty1 / faculty123</p>
          <p>Student: student1 / student123</p>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-md animate-slide-up">
          <Link to="/" className="text-brand-700 font-display font-bold text-xl mb-8 block">← Smart Attendance</Link>
          <h2 className="font-display text-3xl font-bold text-brand-900 dark:text-white">Sign In</h2>
          <p className="text-slate-500 mt-2 mb-8">Enter your credentials to access your dashboard</p>
          {error && <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">{error}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Username</label>
              <input className="input-field" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input-field pr-12" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-2">
            <Link to="/forgot-password" className="text-sm text-brand-600 hover:underline">Forgot password?</Link>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full mt-6 py-3">
            <LogIn size={20} /> {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <p className="text-center mt-6 text-sm text-slate-500">
            Don&apos;t have an account? <Link to="/register" className="text-brand-600 font-semibold hover:underline">Register</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
