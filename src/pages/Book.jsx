import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import TableCard from '../components/TableCard'
import { createReservation, fetchAvailableTables } from '../lib/api'
import {
  TIME_SLOTS,
  maxReservationDate,
  minReservationDate,
} from '../lib/constants'

const initialForm = {
  customerName: '',
  email: '',
  phone: '',
  date: minReservationDate(),
  time: '18:00',
  guests: 2,
}

export default function Book() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [tables, setTables] = useState([])
  const [selectedTable, setSelectedTable] = useState(null)
  const [loadingTables, setLoadingTables] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!form.date || !form.time || form.guests < 1) return

    setLoadingTables(true)
    setError('')
    fetchAvailableTables(form.date, form.time, Number(form.guests))
      .then((data) => {
        setTables(data)
        setSelectedTable((prev) =>
          prev && data.some((t) => t.id === prev.id) ? prev : null
        )
      })
      .catch((err) => {
        setError(err.message || 'Could not load available tables')
        setTables([])
      })
      .finally(() => setLoadingTables(false))
  }, [form.date, form.time, form.guests])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!selectedTable) {
      setError('Please select an available table.')
      return
    }

    setSubmitting(true)
    try {
      const reservation = await createReservation({
        customerName: form.customerName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        date: form.date,
        time: form.time,
        guests: Number(form.guests),
        tableId: selectedTable.id,
      })
      navigate(`/confirmation/${reservation.id}`, { state: { reservation } })
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl text-brand-900">Book a Table</h1>
      <p className="mt-2 text-stone-600">
        Choose your date, time, and party size, then select from available tables.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-10">
        <section className="rounded-2xl border border-brand-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl text-brand-900">Reservation details</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Date" id="date">
              <input
                type="date"
                id="date"
                name="date"
                required
                min={minReservationDate()}
                max={maxReservationDate()}
                value={form.date}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>
            <Field label="Time" id="time">
              <select
                id="time"
                name="time"
                required
                value={form.time}
                onChange={handleChange}
                className={inputClass}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Guests" id="guests">
              <input
                type="number"
                id="guests"
                name="guests"
                required
                min={1}
                max={20}
                value={form.guests}
                onChange={handleChange}
                className={inputClass}
              />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-brand-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl text-brand-900">Your information</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" id="customerName">
              <input
                type="text"
                id="customerName"
                name="customerName"
                required
                value={form.customerName}
                onChange={handleChange}
                className={inputClass}
                placeholder="Jane Doe"
              />
            </Field>
            <Field label="Phone" id="phone">
              <input
                type="tel"
                id="phone"
                name="phone"
                required
                value={form.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="+1 555 000 0000"
              />
            </Field>
            <Field label="Email" id="email" className="sm:col-span-2">
              <input
                type="email"
                id="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="you@example.com"
              />
            </Field>
          </div>
        </section>

        <section>
          <h2 className="font-display text-xl text-brand-900">Available tables</h2>
          {error && (
            <div className="mt-4">
              <Alert>{error}</Alert>
            </div>
          )}
          {loadingTables ? (
            <LoadingSpinner label="Finding available tables..." />
          ) : tables.length === 0 && !error ? (
            <p className="mt-4 text-stone-600">
              No tables available for this date, time, and party size. Try another slot.
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tables.map((table) => (
                <TableCard
                  key={table.id}
                  table={table}
                  selectable
                  selected={selectedTable?.id === table.id}
                  onSelect={setSelectedTable}
                />
              ))}
            </div>
          )}
        </section>

        <button
          type="submit"
          disabled={submitting || !selectedTable}
          className="w-full rounded-lg bg-brand-700 px-6 py-3 font-medium text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {submitting ? 'Booking...' : 'Confirm Reservation'}
        </button>
      </form>
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-brand-200 px-3 py-2 text-stone-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200'

function Field({ label, id, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-stone-700">
        {label}
      </label>
      {children}
    </div>
  )
}
