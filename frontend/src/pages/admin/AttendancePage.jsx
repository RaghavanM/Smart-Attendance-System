import { useEffect, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { attendanceAPI, coreAPI } from '../../services/api'
import { formatDate } from '../../utils/helpers'

export default function AttendancePage() {
  const [records, setRecords] = useState([])
  const [subjects, setSubjects] = useState([])
  const [filter, setFilter] = useState({ subject: '', status: '' })

  useEffect(() => {
    coreAPI.subjects().then(({ data }) => setSubjects(data.results || data))
  }, [])

  useEffect(() => {
    const params = {}
    if (filter.subject) params.subject = filter.subject
    if (filter.status) params.status = filter.status
    attendanceAPI.records(params).then(({ data }) => setRecords(data.results || data))
  }, [filter])

  const columns = [
    { key: 'student_id', label: 'Student ID' },
    { key: 'student_name', label: 'Name' },
    { key: 'subject_name', label: 'Subject' },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'status', label: 'Status', render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
        r.status === 'present' ? 'bg-emerald-100 text-emerald-700' :
        r.status === 'late' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
      }`}>{r.status}</span>
    )},
    { key: 'method', label: 'Method' },
  ]

  return (
    <div>
      <PageHeader title="Attendance Records" subtitle="View all attendance entries" />
      <div className="flex gap-4 mb-4">
        <select className="input-field w-auto" value={filter.subject} onChange={(e) => setFilter({...filter, subject: e.target.value})}>
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="input-field w-auto" value={filter.status} onChange={(e) => setFilter({...filter, status: e.target.value})}>
          <option value="">All Status</option>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="late">Late</option>
        </select>
      </div>
      <div className="glass-card p-4"><DataTable columns={columns} data={records} /></div>
    </div>
  )
}
