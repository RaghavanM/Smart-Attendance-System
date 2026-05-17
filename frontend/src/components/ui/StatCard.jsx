export default function StatCard({ title, value, subtitle, icon: Icon, color = 'brand', trend }) {
  const colors = {
    brand: 'from-brand-600 to-brand-800',
    emerald: 'from-emerald-500 to-emerald-600',
    purple: 'from-accent-purple to-violet-600',
    orange: 'from-accent-orange to-amber-500',
  }
  return (
    <div className="stat-card group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
          <p className="text-3xl font-display font-bold text-brand-900 dark:text-white mt-1">{value}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
          {trend && <p className={`text-xs mt-2 font-medium ${trend > 0 ? 'text-emerald-600' : 'text-red-500'}`}>{trend > 0 ? '+' : ''}{trend}% from last month</p>}
        </div>
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
          {Icon && <Icon size={24} />}
        </div>
      </div>
    </div>
  )
}

