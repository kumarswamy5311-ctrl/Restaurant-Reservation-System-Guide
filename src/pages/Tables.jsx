import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import TableCard from '../components/TableCard'
import { fetchAllTables } from '../lib/api'

export default function Tables() {
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAllTables()
      .then(setTables)
      .catch((err) => setError(err.message || 'Failed to load tables'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-brand-900">Our Tables</h1>
          <p className="mt-2 text-stone-600">
            View all dining tables and their capacity. Availability for a specific time is shown
            when you book.
          </p>
        </div>
        <Link
          to="/book"
          className="inline-flex justify-center rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-800"
        >
          Book a Table
        </Link>
      </div>

      {error && (
        <div className="mt-6">
          <Alert>{error}</Alert>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading tables..." />
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => (
            <TableCard key={table.id} table={table} />
          ))}
        </div>
      )}

      {!loading && !error && tables.length === 0 && (
        <p className="mt-8 text-center text-stone-600">
          No tables found. Run the seed script in Supabase.
        </p>
      )}
    </div>
  )
}
