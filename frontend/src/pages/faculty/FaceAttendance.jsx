import { useEffect, useRef, useState } from 'react'
import { Camera, Upload, Loader2, AlertCircle } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import { attendanceAPI, coreAPI } from '../../services/api'

export default function FaceAttendance() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [subjects, setSubjects] = useState([])
  const [subjectId, setSubjectId] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [result, setResult] = useState(null)
  const [registerStudent, setRegisterStudent] = useState('')
  const [students, setStudents] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cameraError, setCameraError] = useState('')

  useEffect(() => {
    coreAPI.subjects().then(({ data }) => setSubjects(data.results || data)).catch(() => {})
    coreAPI.students().then(({ data }) => setStudents(data.results || data)).catch(() => {})
    return () => stopCamera()
  }, [])

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setStreaming(false)
  }

  const startCamera = async () => {
    setCameraError('')
    setError('')
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera not supported in this browser. Use Upload Photo instead.')
        return
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      })
      streamRef.current = stream
      const video = videoRef.current
      video.srcObject = stream
      video.muted = true
      video.playsInline = true
      await video.play()
      setStreaming(true)
    } catch (err) {
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow camera access in browser settings.'
          : `Camera error: ${err.message}`
      )
    }
  }

  const sendImageForRecognition = async (blob) => {
    if (!subjectId) {
      setError('Please select a subject first.')
      return
    }
    if (!blob || blob.size === 0) {
      setError('Could not capture image. Try again or upload a photo.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const formData = new FormData()
      formData.append('subject_id', subjectId)
      formData.append('image', blob, 'capture.jpg')
      const { data } = await attendanceAPI.faceRecognize(formData)
      setResult(data)
      if (data.detail && !data.marked?.length) {
        setError(data.detail)
      }
    } catch (err) {
      const detail = err.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Face recognition failed. Register student faces first.')
    } finally {
      setLoading(false)
    }
  }

  const captureAndRecognize = async () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    if (!streaming || video.readyState < 2) {
      setError('Camera is not ready. Click Start Camera and wait a moment.')
      return
    }

    const width = video.videoWidth
    const height = video.videoHeight
    if (!width || !height) {
      setError('Video not ready. Wait a second and try again.')
      return
    }

    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, width, height)

    const blob = await new Promise((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
    })
    await sendImageForRecognition(blob)
  }

  const uploadForRecognition = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    await sendImageForRecognition(file)
    e.target.value = ''
  }

  const registerFace = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !registerStudent) {
      setError('Select a student and choose a photo.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('student_id', registerStudent)
      formData.append('image', file)
      await attendanceAPI.faceRegister(formData)
      setResult({ detail: 'Face registered successfully! You can now use Capture & Mark.' })
    } catch (err) {
      setError(err.response?.data?.detail || 'Face registration failed.')
    } finally {
      setLoading(false)
      e.target.value = ''
    }
  }

  return (
    <div>
      <PageHeader
        title="Face Recognition"
        subtitle="Register faces first, then capture to mark attendance (works with webcam or photo upload)"
      />

      <div className="mb-4 p-4 rounded-xl bg-brand-50 border border-brand-100 text-sm text-brand-800 flex gap-2">
        <AlertCircle size={18} className="shrink-0 mt-0.5" />
        <span>
          <strong>Step 1:</strong> Register each student&apos;s face (right panel).
          <strong> Step 2:</strong> Select subject → Start Camera → Capture & Mark.
        </span>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm border border-red-100">{error}</div>
      )}
      {cameraError && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 text-amber-800 text-sm border border-amber-100">{cameraError}</div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 text-brand-900 dark:text-white">Live Recognition</h3>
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

          <video
            ref={videoRef}
            className="w-full rounded-2xl bg-black aspect-video object-cover"
            playsInline
            muted
          />
          <canvas ref={canvasRef} className="hidden" />

          <div className="flex flex-wrap gap-3 mt-4">
            {!streaming ? (
              <button type="button" onClick={startCamera} className="btn-primary">
                <Camera size={18} /> Start Camera
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={captureAndRecognize}
                  disabled={!subjectId || loading}
                  className="btn-primary disabled:opacity-50"
                >
                  {loading ? <><Loader2 className="animate-spin" size={18} /> Processing...</> : 'Capture & Mark'}
                </button>
                <button type="button" onClick={stopCamera} className="btn-secondary">
                  Stop Camera
                </button>
              </>
            )}
            <label className="btn-secondary cursor-pointer inline-flex">
              <Upload size={18} /> Upload Photo
              <input type="file" accept="image/*" capture="user" className="hidden" onChange={uploadForRecognition} />
            </label>
          </div>

          {result && (
            <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
              {result.faces_detected !== undefined && (
                <p className="font-semibold text-emerald-700">Faces detected: {result.faces_detected}</p>
              )}
              {result.detail && <p className="text-sm text-emerald-800 mt-1">{result.detail}</p>}
              {result.engine && <p className="text-xs text-slate-500 mt-1">Engine: {result.engine}</p>}
              {result.marked?.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {result.marked.map((m, i) => (
                    <li key={i} className="text-sm">
                      {m.name} ({m.student_id}) — {m.created ? 'Marked present' : 'Already marked'}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="glass-card p-6">
          <h3 className="font-bold mb-4 text-brand-900 dark:text-white">Register Face</h3>
          <p className="text-sm text-slate-500 mb-4">Upload a clear front-facing photo of the student before using recognition.</p>
          <select
            className="input-field mb-4"
            value={registerStudent}
            onChange={(e) => setRegisterStudent(e.target.value)}
          >
            <option value="">Select Student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.student_id} - {s.user?.first_name} {s.user?.last_name}
              </option>
            ))}
          </select>
          <label className="btn-primary cursor-pointer inline-flex w-full justify-center">
            <Upload size={18} /> Upload & Register Face
            <input type="file" accept="image/*" className="hidden" onChange={registerFace} disabled={loading} />
          </label>
        </div>
      </div>
    </div>
  )
}
