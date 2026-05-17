import { useEffect, useState } from 'react'
import { ClipboardList, ScanFace, QrCode, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/ui/StatCard'
import PageHeader from '../../components/ui/PageHeader'
import { attendanceAPI } from '../../services/api'

export default function FacultyDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [recent, setRecent] = useState([])

  useEffect(() => {
    attendanceAPI.analytics().then(({ data }) => setAnalytics(data))
    attendanceAPI.records({ page_size: 5 }).then(({ data }) => setRecent(data.results || data))
  }, [])

  return (
    <div>
      <PageHeader title="Faculty Dashboard" subtitle="Manage your classes and attendance" />
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard title="Today's Records" value={analytics?.summary?.total || 0} icon={ClipboardList} color="brand" />
        <StatCard title="Present Rate" value={`${analytics?.summary?.overall_percentage || 0}%`} icon={TrendingUp} color="emerald" />
        <Link to="/faculty/attendance" className="stat-card flex flex-col items-center justify-center text-center hover:border-brand-300 border-2 border-transparent">
          <ClipboardList className="text-brand-700 mb-2" size={32} />
          <span className="font-semibold text-brand-900">Manual Attendance</span>
        </Link>
        <Link to="/faculty/face" className="stat-card flex flex-col items-center justify-center text-center hover:border-emerald-300 border-2 border-transparent">
          <ScanFace className="text-emerald-600 mb-2" size={32} />
          <span className="font-semibold text-brand-900">Face Recognition</span>
        </Link>
      </div>
      <div className="glass-card p-6">
        <h3 className="font-bold mb-4">Recent Attendance</h3>
        <div className="space-y-2">
          {recent.map((r) => (
            <div key={r.id} className="flex justify-between py-2 border-b border-slate-100">
              <span>{r.student_name} - {r.subject_name}</span>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${r.status === 'present' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
