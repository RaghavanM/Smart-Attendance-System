import { useEffect, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import { AttendancePieChart, MonthlyTrendChart, DepartmentBarChart, SubjectBarChart } from '../../components/charts/AttendanceCharts'
import { attendanceAPI, coreAPI } from '../../services/api'

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null)
  const [filters, setFilters] = useState({ department: '', subject: '' })
  const [departments, setDepartments] = useState([])
  const [subjects, setSubjects] = useState([])

  useEffect(() => {
    coreAPI.departments().then(({ data }) => setDepartments(data.results || data))
    coreAPI.subjects().then(({ data }) => setSubjects(data.results || data))
  }, [])

  useEffect(() => {
    const params = {}
    if (filters.department) params.department = filters.department
    if (filters.subject) params.subject = filters.subject
    attendanceAPI.analytics(params).then(({ data }) => setAnalytics(data))
  }, [filters])

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Attendance insights and trends" />
      <div className="flex flex-wrap gap-4 mb-6">
        <select className="input-field w-auto" value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })}>
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select className="input-field w-auto" value={filters.subject} onChange={(e) => setFilters({ ...filters, subject: e.target.value })}>
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Attendance Distribution</h3>
          <AttendancePieChart data={analytics?.summary} />
        </div>
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">Monthly Trends</h3>
          <MonthlyTrendChart data={analytics?.monthly_trends} />
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">By Department</h3>
          <DepartmentBarChart data={analytics?.by_department} />
        </div>
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4">By Subject</h3>
          <SubjectBarChart data={analytics?.by_subject} />
        </div>
      </div>
      {analytics?.low_attendance_alerts?.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="font-bold text-red-600 mb-4">Low Attendance Alerts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b"><th className="text-left py-2">Student</th><th className="text-left py-2">ID</th><th className="text-right py-2">%</th></tr></thead>
              <tbody>
                {analytics.low_attendance_alerts.map((a) => (
                  <tr key={a.student_id} className="border-b border-slate-100">
                    <td className="py-2">{a.name}</td>
                    <td>{a.student_id}</td>
                    <td className="text-right text-red-500 font-semibold">{a.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
