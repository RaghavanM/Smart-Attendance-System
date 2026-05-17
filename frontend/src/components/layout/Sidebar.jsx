import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, BookOpen, Building2, ClipboardList,
  BarChart3, FileText, Settings, ScanFace, QrCode, GraduationCap, Bell,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/students', icon: GraduationCap, label: 'Students' },
  { to: '/admin/faculty', icon: Users, label: 'Faculty' },
  { to: '/admin/departments', icon: Building2, label: 'Departments' },
  { to: '/admin/subjects', icon: BookOpen, label: 'Subjects' },
  { to: '/admin/attendance', icon: ClipboardList, label: 'Attendance' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/admin/reports', icon: FileText, label: 'Reports' },
  { to: '/admin/settings', icon: Settings, label: 'Settings' },
]

const facultyLinks = [
  { to: '/faculty', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/faculty/attendance', icon: ClipboardList, label: 'Take Attendance' },
  { to: '/faculty/face', icon: ScanFace, label: 'Face Recognition' },
  { to: '/faculty/qr', icon: QrCode, label: 'QR Attendance' },
  { to: '/faculty/reports', icon: FileText, label: 'Reports' },
  { to: '/faculty/analytics', icon: BarChart3, label: 'Statistics' },
  { to: '/faculty/settings', icon: Settings, label: 'Settings' },
]

const studentLinks = [
  { to: '/student', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/student/attendance', icon: ClipboardList, label: 'My Attendance' },
  { to: '/student/scan', icon: QrCode, label: 'Scan QR' },
  { to: '/student/reports', icon: FileText, label: 'Reports' },
  { to: '/student/alerts', icon: Bell, label: 'Alerts' },
  { to: '/student/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { user } = useAuth()
  const links = user?.role === 'admin' ? adminLinks : user?.role === 'faculty' ? facultyLinks : studentLinks

  return (
    <aside className={`fixed left-0 top-0 h-full z-40 bg-gradient-to-b from-brand-900 to-brand-800 text-white transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center font-bold text-lg shrink-0">SA</div>
        {!collapsed && (
          <div>
            <h1 className="font-display font-bold text-sm leading-tight">Smart Attendance</h1>
            <p className="text-xs text-brand-200 capitalize">{user?.role} Panel</p>
          </div>
        )}
      </div>
      <nav className="p-3 space-y-1 mt-2">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-white/15 text-white shadow-lg'
                  : 'text-brand-200 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={20} className="shrink-0" />
            {!collapsed && <span className="font-medium text-sm">{label}</span>}
          </NavLink>
        ))}
      </nav>
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center shadow-lg hover:bg-emerald-600"
      >
        {collapsed ? '›' : '‹'}
      </button>
    </aside>
  )
}

