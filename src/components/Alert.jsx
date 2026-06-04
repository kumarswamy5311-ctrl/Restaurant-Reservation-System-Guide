export default function Alert({ type = 'error', children }) {
  const styles =
    type === 'error'
      ? 'bg-red-50 text-red-800 border-red-200'
      : type === 'success'
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
        : 'bg-amber-50 text-amber-900 border-amber-200'

  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${styles}`} role="alert">
      {children}
    </div>
  )
}
