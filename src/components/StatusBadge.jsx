const styles = {
  Pending: 'bg-amber-100 text-amber-900',
  Confirmed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-stone-200 text-stone-600',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status] || styles.Pending}`}
    >
      {status}
    </span>
  )
}
