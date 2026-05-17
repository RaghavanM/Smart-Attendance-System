import { useState } from 'react'
import { Save } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { useAuth } from '../../context/AuthContext'
import { authAPI } from '../../services/api'

export default function SettingsPage() {
  const { user, setUser } = useAuth()
  const [profile, setProfile] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })
  const [passwords, setPasswords] = useState({ old_password: '', new_password: '' })
  const [message, setMessage] = useState('')

  const saveProfile = async (e) => {
    e.preventDefault()
    const formData = new FormData()
    Object.entries(profile).forEach(([k, v]) => formData.append(k, v))
    const { data } = await authAPI.updateProfile(formData)
    setUser(data)
    setMessage('Profile updated!')
  }

  const changePassword = async (e) => {
    e.preventDefault()
    await authAPI.passwordChange(passwords)
    setPasswords({ old_password: '', new_password: '' })
    setMessage('Password changed!')
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your profile and security" />
      {message && <p className="mb-4 text-emerald-600 font-medium">{message}</p>}
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={saveProfile} className="glass-card p-6 space-y-4">
          <h3 className="font-bold text-brand-900 dark:text-white">Profile</h3>
          {['first_name', 'last_name', 'email', 'phone'].map((f) => (
            <div key={f}>
              <label className="text-sm font-medium capitalize">{f.replace('_', ' ')}</label>
              <input className="input-field mt-1" value={profile[f]} onChange={(e) => setProfile({...profile, [f]: e.target.value})} />
            </div>
          ))}
          <button type="submit" className="btn-primary"><Save size={18} /> Save Profile</button>
        </form>
        <form onSubmit={changePassword} className="glass-card p-6 space-y-4">
          <h3 className="font-bold text-brand-900 dark:text-white">Change Password</h3>
          <input type="password" className="input-field" placeholder="Current password" value={passwords.old_password} onChange={(e) => setPasswords({...passwords, old_password: e.target.value})} required />
          <input type="password" className="input-field" placeholder="New password" value={passwords.new_password} onChange={(e) => setPasswords({...passwords, new_password: e.target.value})} required />
          <button type="submit" className="btn-secondary w-full">Update Password</button>
        </form>
      </div>
    </div>
  )
}
