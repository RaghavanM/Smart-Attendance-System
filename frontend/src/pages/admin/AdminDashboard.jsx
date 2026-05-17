import { useEffect, useState } from 'react'
import { Users, GraduationCap, ClipboardCheck, TrendingUp } from 'lucide-react'
import StatCard from '../../components/ui/StatCard'
import PageHeader from '../../components/ui/PageHeader'
import { AttendancePieChart, MonthlyTrendChart } from '../../components/charts/AttendanceCharts'
import { attendanceAPI, coreAPI } from '../../services/api'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, faculty: 0, attendance: 0 })
  const [analytics, setAnalytics] = useState(null)

  useEffect(() => {
    Promise.all([
      coreAPI.students({ page_size: 1 }),
      coreAPI.faculty({ page_size: 1 }),
      attendanceAPI.records({ page_size: 1 }),
      attendanceAPI.analytics(),
    ]).then(([s, f, a, an]) => {
      setStats({
        students: s.data.count || s.data.results?.length || 0,
        faculty: f.data.count || f.data.results?.length || 0,
        attendance: a.data.count || a.data.results?.length || 0,
      })
      setAnalytics(an.data)
    }).catch(() => {})
  }, [])

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Overview of attendance system" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Students" value={stats.students} icon={GraduationCap} color="brand" />
        <StatCard title="Faculty Members" value={stats.faculty} icon={Users} color="purple" />
        <StatCard title="Attendance Records" value={stats.attendance} icon={ClipboardCheck} color="emerald" />
        <StatCard title="Overall Rate" value={`${analytics?.summary?.overall_percentage || 0}%`} icon={TrendingUp} color="orange" trend={5} />
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-display font-bold text-brand-900 dark:text-white mb-4">Attendance Overview</h3>
          <AttendancePieChart data={analytics?.summary} />
        </div>
        <div className="glass-card p-6">
          <h3 className="font-display font-bold text-brand-900 dark:text-white mb-4">Monthly Trends</h3>
          <MonthlyTrendChart data={analytics?.monthly_trends} />
        </div>
      </div>
    </div>
  )
}
