import { useEffect, useState } from 'react'
import { Save, Loader2 } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { attendanceAPI, coreAPI } from '../../services/api'

export default function TakeAttendance() {
  const [subjects, setSubjects] = useState([])
  const [students, setStudents] = useState([])
  const [subjectId, setSubjectId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [marks, setMarks] = useState({})
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    coreAPI.subjects()
      .then(({ data }) => setSubjects(data.results || data))
      .catch(() => setError('Failed to load subjects.'))
  }, [])

  useEffect(() => {
    if (!subjectId) {
      setStudents([])
      setMarks({})
      return
    }
    setLoading(true)
    setError('')
    coreAPI.students({ subject: subjectId })
      .then(({ data }) => {
        const list = data.results || data
        setStudents(list)
        const init = {}
        list.forEach((s) => { init[s.id] = 'present' })
        setMarks(init)
        if (list.length === 0) {
          setError('No students enrolled in this subject.')
        }
      })
      .catch((err) => {
        setStudents([])
        setError(err.response?.data?.detail || 'Failed to load students. Please try again.')
      })
      .finally(() => setLoading(false))
  }, [subjectId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!subjectId || students.length === 0) return
    setSubmitting(true)
    setError('')
    setMsg('')
    try {
      const records = students.map((s) => ({
        student_id: s.id,
        status: marks[s.id] || 'present',
      }))
      await attendanceAPI.bulkMark({
        subject: Number(subjectId),
        date,
        records,
      })
      setMsg('Attendance saved successfully!')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save attendance.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <PageHeader title="Take Attendance" subtitle="Mark attendance manually" />

      <form onSubmit={handleSubmit}>
        <div className="glass-card p-6 mb-6 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium mb-1.5">Subject</label>
            <select
              className="input-field"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              required
            >
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Date</label>
            <input
              type="date"
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">{error}</div>
        )}
        {msg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm border border-emerald-100">{msg}</div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
            <Loader2 className="animate-spin" size={24} />
            Loading students...
          </div>
        )}

        {!loading && subjectId && students.length > 0 && (
          <div className="glass-card p-6 mb-6">
            <h3 className="font-semibold text-brand-900 dark:text-white mb-4">
              Students ({students.length})
            </h3>
            <div className="space-y-3">
              {students.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                  <span className="font-medium">
                    {s.user?.first_name} {s.user?.last_name}{' '}
                    <span className="text-slate-400 text-sm">({s.student_id})</span>
                  </span>
                  <select
                    className="input-field w-36"
                    value={marks[s.id] || 'present'}
                    onChange={(e) => setMarks({ ...marks, [s.id]: e.target.value })}
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {subjectId && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || loading || students.length === 0}
              className="btn-primary px-8 py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <><Loader2 className="animate-spin" size={20} /> Saving...</>
              ) : (
                <><Save size={20} /> Submit Attendance</>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
