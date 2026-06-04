export default function TableCard({ table, selected, onSelect, selectable = false }) {
  const statusColors = {
    available: 'bg-emerald-100 text-emerald-800',
    occupied: 'bg-amber-100 text-amber-800',
    maintenance: 'bg-stone-200 text-stone-600',
  }

  const isSelectable = selectable && table.status === 'available'

  return (
    <div
      className={`rounded-xl border-2 bg-white p-5 shadow-sm transition ${
        selected
          ? 'border-brand-600 ring-2 ring-brand-200'
          : 'border-brand-100 hover:border-brand-300'
      } ${isSelectable ? 'cursor-pointer' : ''}`}
      onClick={isSelectable && onSelect ? () => onSelect(table) : undefined}
      onKeyDown={
        isSelectable && onSelect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(table)
              }
            }
          : undefined
      }
      role={isSelectable ? 'button' : undefined}
      tabIndex={isSelectable ? 0 : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-xl text-brand-900">Table {table.table_number}</h3>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColors[table.status] || statusColors.available}`}
        >
          {table.status}
        </span>
      </div>
      <p className="mt-2 text-stone-600">Seats up to {table.capacity} guests</p>
      {selected && (
        <p className="mt-3 text-sm font-medium text-brand-700">Selected for your reservation</p>
      )}
    </div>
  )
}
