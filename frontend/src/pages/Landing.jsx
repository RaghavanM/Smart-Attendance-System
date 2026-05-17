import { Link } from 'react-router-dom'
import { ScanFace, QrCode, BarChart3, Shield, ArrowRight, CheckCircle } from 'lucide-react'

const features = [
  { icon: ScanFace, title: 'AI Face Recognition', desc: 'Automatic attendance via webcam with multi-face detection.' },
  { icon: QrCode, title: 'QR Code Attendance', desc: 'Dynamic QR sessions with expiry and duplicate prevention.' },
  { icon: BarChart3, title: 'Smart Analytics', desc: 'Real-time dashboards, trends, and low-attendance alerts.' },
  { icon: Shield, title: 'Secure & Role-Based', desc: 'JWT authentication with admin, faculty, and student roles.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-emerald-50">
      <nav className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-800 text-white flex items-center justify-center font-bold">SA</div>
          <span className="font-display font-bold text-brand-900">Smart Attendance</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-brand-800 font-medium hover:text-brand-600">Login</Link>
          <Link to="/register" className="btn-primary">Get Started</Link>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="animate-slide-up">
          <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-semibold mb-6">
            AI-Powered Attendance System
          </span>
          <h1 className="font-display text-5xl lg:text-6xl font-extrabold text-brand-900 leading-tight">
            Smart Attendance
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-brand-700 to-emerald-500">
              Made Simple
            </span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 leading-relaxed">
            Modern attendance management with face recognition, QR scanning,
            analytics dashboards, and role-based access for your institution.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/register" className="btn-primary text-lg px-8 py-3">
              Start Free <ArrowRight size={20} />
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-3">View Demo</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-6">
            {['Face Recognition', 'QR Attendance', 'PDF Reports'].map((t) => (
              <span key={t} className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle size={16} className="text-emerald-500" /> {t}
              </span>
            ))}
          </div>
        </div>
        <div className="relative animate-float hidden lg:block">
          <div className="glass-card p-8 shadow-2xl">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Present Today', val: '94%', color: 'bg-emerald-500' },
                { label: 'Active Students', val: '1,248', color: 'bg-brand-700' },
                { label: 'Face Scans', val: '856', color: 'bg-accent-purple' },
                { label: 'QR Sessions', val: '42', color: 'bg-accent-orange' },
              ].map((s) => (
                <div key={s.label} className="p-4 rounded-2xl bg-slate-50">
                  <div className={`w-8 h-8 rounded-lg ${s.color} mb-3`} />
                  <p className="text-2xl font-bold text-brand-900">{s.val}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="font-display text-3xl font-bold text-center text-brand-900 mb-12">Powerful Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card p-6 hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mb-4 group-hover:bg-brand-700 group-hover:text-white transition">
                <Icon size={24} />
              </div>
              <h3 className="font-display font-bold text-brand-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        © 2026 AI-Based Smart Attendance Management System
      </footer>
    </div>
  )
}

