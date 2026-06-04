import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../../components/Alert'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import {
  deleteReservation,
  fetchAllReservations,
  updateReservationStatus,
} from '../../lib/api'
import { RESERVATION_STATUSES, formatDate, formatTime12 } from '../../lib/constants'

export default function AdminDashboard() {
  const { signOut, user } = useAuth()
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchDate, setSearchDate] = useState('')
  const [searchName, setSearchName] = useState('')
  const [actionId, setActionId] = useState(null)

  const loadReservations = useCallback(async () => {
    setError('')
    setLoading(true)
    try {
      const data = await fetchAllReservations()
      setReservations(data)
    } catch (err) {
      setError(err.message || 'Failed to load reservations')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadReservations()
  }, [loadReservations])

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      const matchDate = !searchDate || r.reservation_date === searchDate
      const matchName =
        !searchName ||
        r.customer_name.toLowerCase().includes(searchName.toLowerCase())
      return matchDate && matchName
    })
  }, [reservations, searchDate, searchName])

  const handleStatusChange = async (id, status) => {
    setActionId(id)
    setError('')
    try {
      const updated = await updateReservationStatus(id, status)
      setReservations((prev) => prev.map((r) => (r.id === id ? updated : r)))
    } catch (err) {
      setError(err.message || 'Failed to update status')
    } finally {
      setActionId(null)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this reservation?')) return
    setActionId(id)
    setError('')
    try {
      await deleteReservation(id)
      setReservations((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err.message || 'Failed to delete reservation')
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-brand-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-brand-900">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-stone-600">Signed in as {user?.email}</p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadReservations}
            className="rounded-lg border border-brand-300 px-4 py-2 text-sm font-medium text-brand-800 hover:bg-brand-50"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={() => signOut()}
            className="rounded-lg bg-stone-800 px-4 py-2 text-sm font-medium text-white hover:bg-stone-900"
          >
            Sign Out
          </button>
          <Link
            to="/"
            className="rounded-lg border border-brand-300 px-4 py-2 text-sm font-medium text-brand-800 hover:bg-brand-50"
          >
            Site
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total" value={reservations.length} />
        <StatCard
          label="Confirmed"
          value={reservations.filter((r) => r.status === 'Confirmed').length}
        />
        <StatCard
          label="Pending"
          value={reservations.filter((r) => r.status === 'Pending').length}
        />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input
          type="date"
          value={searchDate}
          onChange={(e) => setSearchDate(e.target.value)}
          className="rounded-lg border border-brand-200 px-3 py-2 text-sm"
          placeholder="Filter by date"
        />
        <input
          type="search"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          placeholder="Search by customer name"
          className="flex-1 rounded-lg border border-brand-200 px-3 py-2 text-sm"
        />
        {(searchDate || searchName) && (
          <button
            type="button"
            onClick={() => {
              setSearchDate('')
              setSearchName('')
            }}
            className="text-sm text-brand-700 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4">
          <Alert>{error}</Alert>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading reservations..." />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-brand-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-brand-100 bg-brand-50/80">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Date / Time</th>
                <th className="px-4 py-3 font-semibold">Guests</th>
                <th className="px-4 py-3 font-semibold">Table</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-brand-50 hover:bg-brand-50/30">
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.customer_name}</p>
                    <p className="text-xs text-stone-500">{r.email}</p>
                    <p className="text-xs text-stone-500">{r.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    {formatDate(r.reservation_date)}
                    <br />
                    <span className="text-stone-600">
                      {formatTime12(r.reservation_time?.slice(0, 5))}
                    </span>
                  </td>
                  <td className="px-4 py-3">{r.guests}</td>
                  <td className="px-4 py-3">
                    {r.restaurant_tables
                      ? `Table ${r.restaurant_tables.table_number}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-2">
                      <select
                        value={r.status}
                        disabled={actionId === r.id}
                        onChange={(e) => handleStatusChange(r.id, e.target.value)}
                        className="rounded border border-brand-200 px-2 py-1 text-xs"
                      >
                        {RESERVATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={actionId === r.id}
                        onClick={() => handleDelete(r.id)}
                        className="text-left text-xs font-medium text-red-700 hover:text-red-900 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="px-4 py-8 text-center text-stone-500">No reservations match your filters.</p>
          )}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-brand-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{label}</p>
      <p className="mt-1 font-display text-3xl text-brand-900">{value}</p>
    </div>
  )
}
