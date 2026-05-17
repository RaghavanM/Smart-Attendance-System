import { useEffect, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import { attendanceAPI } from '../../services/api'

export default function AlertsPage() {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    attendanceAPI.notifications().then(({ data }) => setNotifications(data.results || data))
  }, [])

  const markAllRead = async () => {
    await attendanceAPI.markAllRead()
    setNotifications((n) => n.map((x) => ({ ...x, is_read: true })))
  }

  return (
    <div>
      <PageHeader title="Alerts" subtitle="Attendance notifications"
        action={<button onClick={markAllRead} className="btn-secondary text-sm">Mark all read</button>} />
      <div className="space-y-3">
        {notifications.map((n) => (
          <div key={n.id} className={`glass-card p-4 border-l-4 ${n.notification_type === 'warning' ? 'border-accent-orange' : 'border-brand-500'} ${!n.is_read ? 'ring-2 ring-brand-100' : ''}`}>
            <h4 className="font-semibold text-brand-900 dark:text-white">{n.title}</h4>
            <p className="text-sm text-slate-500 mt-1">{n.message}</p>
            <p className="text-xs text-slate-400 mt-2">{new Date(n.created_at).toLocaleString()}</p>
          </div>
        ))}
        {!notifications.length && <p className="text-center text-slate-400 py-12">No notifications yet.</p>}
      </div>
    </div>
  )
}
