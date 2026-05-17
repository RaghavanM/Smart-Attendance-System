import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', password_confirm: '',
    first_name: '', last_name: '', role: 'student', phone: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/login', { state: { message: 'Registration successful! Please login.' } })
    } catch (err) {
      const data = err.response?.data
      setError(typeof data === 'object' ? Object.values(data).flat().join(' ') : 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  const field = (name, label, type = 'text') => (
    <div>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      <input type={type} className="input-field" value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} required={name !== 'phone'} />
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-brand-50 to-emerald-50">
      <form onSubmit={handleSubmit} className="w-full max-w-lg glass-card p-8 animate-slide-up">
        <Link to="/" className="text-brand-700 font-display font-bold text-xl mb-6 block">← Smart Attendance</Link>
        <h2 className="font-display text-3xl font-bold text-brand-900">Create Account</h2>
        <p className="text-slate-500 mt-2 mb-6">Register as student or faculty</p>
        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">{error}</div>}
        <div className="grid grid-cols-2 gap-4">
          {field('first_name', 'First Name')}
          {field('last_name', 'Last Name')}
          <div className="col-span-2">{field('username', 'Username')}</div>
          <div className="col-span-2">{field('email', 'Email', 'email')}</div>
          <div>{field('phone', 'Phone')}</div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Role</label>
            <select className="input-field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
            </select>
          </div>
          {field('password', 'Password', 'password')}
          {field('password_confirm', 'Confirm Password', 'password')}
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full mt-6 py-3">
          <UserPlus size={20} /> {loading ? 'Creating...' : 'Register'}
        </button>
        <p className="text-center mt-4 text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-brand-600 font-semibold">Sign In</Link>
        </p>
      </form>
    </div>
  )
}
