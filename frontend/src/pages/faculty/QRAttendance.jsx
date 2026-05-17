import { useEffect, useState } from 'react'
import { QrCode, Loader2, Copy, Check } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { attendanceAPI, coreAPI } from '../../services/api'

export default function QRAttendance() {
  const [subjects, setSubjects] = useState([])
  const [subjectId, setSubjectId] = useState('')
  const [session, setSession] = useState(null)
  const [qrImage, setQrImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    coreAPI.subjects()
      .then(({ data }) => setSubjects(data.results || data))
      .catch(() => setError('Failed to load subjects.'))
  }, [])

  const generateQR = async () => {
    if (!subjectId) return
    setLoading(true)
    setError('')
    setSession(null)
    setQrImage(null)
    try {
      const { data } = await attendanceAPI.createQRSession(Number(subjectId))
      setSession(data)
      if (data.qr_image) {
        setQrImage(data.qr_image)
      } else {
        setError('QR session created but image was not returned.')
      }
    } catch (err) {
      const detail = err.response?.data?.detail
      setError(
        typeof detail === 'string'
          ? detail
          : err.response?.data?.subject?.[0] || 'Failed to generate QR code. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const copySessionId = () => {
    if (session?.session_id) {
      navigator.clipboard.writeText(session.session_id)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div>
      <PageHeader title="QR Attendance" subtitle="Generate time-limited QR codes for students to scan" />
      <div className="glass-card p-6 max-w-lg">
        <label className="block text-sm font-medium mb-1.5">Subject</label>
        <select
          className="input-field mb-4"
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
        >
          <option value="">Select Subject</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
          ))}
        </select>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">{error}</div>
        )}

        <button
          type="button"
          onClick={generateQR}
          disabled={!subjectId || loading}
          className="btn-primary w-full mb-6 disabled:opacity-50"
        >
          {loading ? (
            <><Loader2 className="animate-spin" size={18} /> Generating...</>
          ) : (
            <><QrCode size={18} /> Generate QR Code</>
          )}
        </button>

        {session && (
          <div className="text-center border-t border-slate-100 pt-6">
            {qrImage ? (
              <img
                src={qrImage}
                alt="Attendance QR Code"
                className="mx-auto w-64 h-64 rounded-2xl shadow-card border-4 border-white"
              />
            ) : (
              <div className="w-64 h-64 mx-auto bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                QR image unavailable
              </div>
            )}
            <p className="mt-4 text-sm text-slate-600 font-medium">
              Students: Scan QR or enter Session ID on the Scan QR page
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <code className="text-xs bg-slate-100 px-3 py-2 rounded-lg break-all max-w-[220px]">
                {session.session_id}
              </code>
              <button
                type="button"
                onClick={copySessionId}
                className="p-2 rounded-lg hover:bg-slate-100 transition"
                title="Copy session ID"
              >
                {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              </button>
            </div>
            <p className="text-sm text-amber-600 mt-3">
              Expires: {new Date(session.expires_at).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
