export default function LoadingSpinner({ fullScreen = false }) {
  const cls = fullScreen
    ? 'min-h-screen flex items-center justify-center'
    : 'flex items-center justify-center py-12'
  return (
    <div className={cls}>
      <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-700 rounded-full animate-spin" />
    </div>
  )
}

