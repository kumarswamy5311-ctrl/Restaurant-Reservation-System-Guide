import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import { fetchReservationById } from '../lib/api'
import { RESTAURANT, formatDate, formatTime12 } from '../lib/constants'

export default function Confirmation() {
  const { id } = useParams()
  const location = useLocation()
  const [reservation, setReservation] = useState(location.state?.reservation ?? null)
  const [loading, setLoading] = useState(!location.state?.reservation)
  const [error, setError] = useState('')

  useEffect(() => {
    if (location.state?.reservation) return

    fetchReservationById(id)
      .then((data) => {
        if (!data) setError('Reservation not found.')
        else setReservation(data)
      })
      .catch((err) => setError(err.message || 'Failed to load reservation'))
      .finally(() => setLoading(false))
  }, [id, location.state?.reservation])

  if (loading) return <LoadingSpinner label="Loading confirmation..." />

  if (error || !reservation) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <Alert>{error || 'Reservation not found.'}</Alert>
        <Link to="/book" className="mt-6 inline-block text-brand-700 hover:underline">
          Make a new reservation
        </Link>
      </div>
    )
  }

  const tableNumber = reservation.restaurant_tables?.table_number

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-lg text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>
        <h1 className="font-display mt-4 text-2xl text-brand-900">Reservation Confirmed</h1>
        <p className="mt-2 text-stone-600">
          Thank you, {reservation.customer_name}. We look forward to welcoming you to{' '}
          {RESTAURANT.name}.
        </p>

        <dl className="mt-8 space-y-3 text-left text-sm">
          <Row label="Confirmation ID" value={reservation.id} mono />
          <Row label="Status" value={<StatusBadge status={reservation.status} />} />
          <Row label="Date" value={formatDate(reservation.reservation_date)} />
          <Row
            label="Time"
            value={formatTime12(reservation.reservation_time?.slice(0, 5))}
          />
          <Row label="Guests" value={reservation.guests} />
          {tableNumber && <Row label="Table" value={`Table ${tableNumber}`} />}
          <Row label="Name" value={reservation.customer_name} />
          <Row label="Email" value={reservation.email} />
          <Row label="Phone" value={reservation.phone} />
        </dl>

        <p className="mt-6 text-xs text-stone-500">
          Save your confirmation ID and use your email to view or cancel this reservation.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/my-reservations"
            className="rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-800"
          >
            My Reservations
          </Link>
          <Link
            to="/"
            className="rounded-lg border border-brand-300 px-5 py-2.5 text-sm font-medium text-brand-800 hover:bg-brand-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, mono }) {
  return (
    <div className="flex justify-between gap-4 border-b border-brand-100 pb-2">
      <dt className="text-stone-500">{label}</dt>
      <dd className={`font-medium text-stone-800 text-right ${mono ? 'font-mono text-xs break-all' : ''}`}>
        {value}
      </dd>
    </div>
  )
}
