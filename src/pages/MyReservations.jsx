import { useState } from 'react'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import { cancelReservationByEmail, fetchReservationsByEmail } from '../lib/api'
import { formatDate, formatTime12 } from '../lib/constants'

export default function MyReservations() {
  const [email, setEmail] = useState('')
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const handleLookup = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const data = await fetchReservationsByEmail(email)
      setReservations(data)
      if (data.length === 0) setError('No reservations found for this email.')
    } catch (err) {
      setError(err.message || 'Failed to load reservations')
      setReservations([])
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return

    setCancellingId(id)
    setError('')
    setSuccess('')

    try {
      await cancelReservationByEmail(id, email)
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'Cancelled' } : r))
      )
      setSuccess('Reservation cancelled successfully.')
    } catch (err) {
      setError(err.message || 'Could not cancel reservation')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl text-brand-900">My Reservations</h1>
      <p className="mt-2 text-stone-600">
        Enter the email you used when booking to view and cancel your reservations.
      </p>

      <form onSubmit={handleLookup} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 rounded-lg border border-brand-200 px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand-700 px-6 py-2.5 font-medium text-white hover:bg-brand-800 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Find Reservations'}
        </button>
      </form>

      {error && (
        <div className="mt-4">
          <Alert>{error}</Alert>
        </div>
      )}
      {success && (
        <div className="mt-4">
          <Alert type="success">{success}</Alert>
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <ul className="mt-8 space-y-4">
          {reservations.map((r) => (
            <li
              key={r.id}
              className="rounded-xl border border-brand-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg text-brand-900">
                    {formatDate(r.reservation_date)} at{' '}
                    {formatTime12(r.reservation_time?.slice(0, 5))}
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    {r.guests} guests · {r.customer_name}
                  </p>
                  <p className="mt-1 font-mono text-xs text-stone-400">ID: {r.id}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
              {r.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() => handleCancel(r.id)}
                  disabled={cancellingId === r.id}
                  className="mt-4 text-sm font-medium text-red-700 hover:text-red-900 disabled:opacity-50"
                >
                  {cancellingId === r.id ? 'Cancelling...' : 'Cancel reservation'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
