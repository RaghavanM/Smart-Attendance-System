import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { attendanceAPI, coreAPI } from '../../services/api'
import { downloadBlob } from '../../utils/helpers'

export default function ReportsPage() {
  const [subjects, setSubjects] = useState([])
  const [filters, setFilters] = useState({ subject: '', date_from: '', date_to: '', format: 'csv' })

  useEffect(() => {
    coreAPI.subjects().then(({ data }) => setSubjects(data.results || data))
  }, [])

  const handleExport = async () => {
    const params = { format: filters.format }
    if (filters.subject) params.subject = filters.subject
    if (filters.date_from) params.date_from = filters.date_from
    if (filters.date_to) params.date_to = filters.date_to
    const { data } = await attendanceAPI.exportReport(params)
    const ext = filters.format === 'pdf' ? 'pdf' : 'csv'
    const type = filters.format === 'pdf' ? 'application/pdf' : 'text/csv'
    downloadBlob(new Blob([data], { type }), `attendance_report.${ext}`)
  }

  return (
    <div>
      <PageHeader title="Reports" subtitle="Export attendance data" />
      <div className="glass-card p-6 max-w-xl space-y-4">
        <select className="input-field" value={filters.subject} onChange={(e) => setFilters({...filters, subject: e.target.value})}>
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-4">
          <input type="date" className="input-field" value={filters.date_from} onChange={(e) => setFilters({...filters, date_from: e.target.value})} />
          <input type="date" className="input-field" value={filters.date_to} onChange={(e) => setFilters({...filters, date_to: e.target.value})} />
        </div>
        <select className="input-field" value={filters.format} onChange={(e) => setFilters({...filters, format: e.target.value})}>
          <option value="csv">CSV</option>
          <option value="pdf">PDF</option>
        </select>
        <button onClick={handleExport} className="btn-primary w-full"><Download size={18} /> Export Report</button>
      </div>
    </div>
  )
}
