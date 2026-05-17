import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Moon, Sun, Menu, Bell } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { getInitials } from '../../utils/helpers'

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className={`transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        <header className="sticky top-0 z-30 glass-card mx-4 mt-4 px-6 py-4 flex items-center justify-between">
          <button className="lg:hidden p-2" type="button"><Menu size={22} /></button>
          <div>
            <h2 className="font-display font-bold text-lg text-brand-900 dark:text-white">
              Welcome back, {user?.first_name || user?.username}!
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{user?.role} Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={toggle} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition">
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button type="button" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-accent-orange rounded-full" />
            </button>
            <div className="flex items-center gap-3 pl-3 border-l border-slate-200 dark:border-slate-600">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-600 to-accent-purple text-white flex items-center justify-center text-sm font-bold">
                {getInitials(`${user?.first_name} ${user?.last_name}`)}
              </div>
              <button type="button" onClick={handleLogout} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition" title="Logout">
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </header>
        <main className="p-6 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

