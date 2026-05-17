import { useEffect, useState } from 'react'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { attendanceAPI } from '../../services/api'
import { formatDate } from '../../utils/helpers'

export default function StudentAttendance() {
  const [records, setRecords] = useState([])

  useEffect(() => {
    attendanceAPI.records().then(({ data }) => setRecords(data.results || data))
  }, [])

  const columns = [
    { key: 'subject_name', label: 'Subject' },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
    { key: 'status', label: 'Status', render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
        r.status === 'present' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
      }`}>{r.status}</span>
    )},
    { key: 'method', label: 'Method' },
  ]

  return (
    <div>
      <PageHeader title="My Attendance" subtitle="View your attendance history" />
      <div className="glass-card p-4"><DataTable columns={columns} data={records} /></div>
    </div>
  )
}
