import { useEffect, useState } from 'react'
import { TrendingUp, BookOpen, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '../../components/ui/StatCard'
import PageHeader from '../../components/ui/PageHeader'
import { SubjectBarChart } from '../../components/charts/AttendanceCharts'
import { attendanceAPI } from '../../services/api'

export default function StudentDashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    attendanceAPI.studentStats().then(({ data }) => setStats(data))
  }, [])

  const chartData = stats?.subjects?.map((s) => ({
    subject: s.code,
    percentage: s.percentage,
  })) || []

  return (
    <div>
      <PageHeader title="Student Dashboard" subtitle="Your attendance overview" />
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Overall Attendance" value={`${stats?.overall_percentage || 0}%`} icon={TrendingUp} color="emerald" />
        <StatCard title="Enrolled Subjects" value={stats?.subjects?.length || 0} icon={BookOpen} color="brand" />
        <Link to="/student/alerts" className="stat-card flex items-center gap-4">
          <AlertTriangle className="text-accent-orange" size={32} />
          <span className="font-semibold">View Alerts</span>
        </Link>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Subject-wise Attendance</h3>
          <SubjectBarChart data={chartData} />
        </div>
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Details</h3>
          <div className="space-y-3">
            {stats?.subjects?.map((s) => (
              <div key={s.code} className="flex justify-between items-center py-2 border-b">
                <span className="font-medium">{s.subject}</span>
                <div className="text-right">
                  <span className={`font-bold ${s.percentage >= 75 ? 'text-emerald-600' : 'text-red-500'}`}>{s.percentage}%</span>
                  <p className="text-xs text-slate-400">{s.present}/{s.total_classes} classes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
