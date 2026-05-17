import { useState } from 'react'
import { QrCode } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { attendanceAPI } from '../../services/api'

export default function ScanQR() {
  const [sessionId, setSessionId] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleScan = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await attendanceAPI.scanQR(sessionId.trim())
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Scan failed.')
    }
  }

  return (
    <div>
      <PageHeader title="Scan QR" subtitle="Mark your attendance by scanning QR code" />
      <form onSubmit={handleScan} className="glass-card p-8 max-w-md mx-auto text-center">
        <QrCode size={64} className="mx-auto text-brand-700 mb-6" />
        <input
          className="input-field mb-4"
          placeholder="Paste session ID from QR code"
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          required
        />
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        {result && <p className="text-emerald-600 font-semibold mb-4">{result.detail}</p>}
        <button type="submit" className="btn-primary w-full">Mark Attendance</button>
      </form>
    </div>
  )
}
