const STORAGE_KEY = 'restaurant_demo_reservations'

const DEMO_TABLES = [
  { id: 'demo-1', table_number: 1, capacity: 2, status: 'available' },
  { id: 'demo-2', table_number: 2, capacity: 2, status: 'available' },
  { id: 'demo-3', table_number: 3, capacity: 4, status: 'available' },
  { id: 'demo-4', table_number: 4, capacity: 4, status: 'available' },
  { id: 'demo-5', table_number: 5, capacity: 6, status: 'available' },
  { id: 'demo-6', table_number: 6, capacity: 6, status: 'available' },
  { id: 'demo-7', table_number: 7, capacity: 8, status: 'available' },
  { id: 'demo-8', table_number: 8, capacity: 2, status: 'maintenance' },
]

function loadReservations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveReservations(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

function newId() {
  return `demo-${crypto.randomUUID()}`
}

function normalizeTime(time) {
  return time.length === 5 ? `${time}:00` : time
}

export function isDemoMode() {
  return import.meta.env.VITE_USE_DEMO === 'true' || !import.meta.env.VITE_SUPABASE_URL
}

export const demoApi = {
  fetchAllTables() {
    return Promise.resolve([...DEMO_TABLES].sort((a, b) => a.table_number - b.table_number))
  },

  fetchAvailableTables(date, time, guests) {
    const slotTime = normalizeTime(time)
    const reservations = loadReservations()
    const available = DEMO_TABLES.filter(
      (t) =>
        t.status === 'available' &&
        t.capacity >= guests &&
        !reservations.some(
          (r) =>
            r.table_id === t.id &&
            r.reservation_date === date &&
            normalizeTime(r.reservation_time) === slotTime &&
            r.status !== 'Cancelled'
        )
    )
    return Promise.resolve(available)
  },

  createReservation(payload) {
    const slotTime = normalizeTime(payload.time)
    const reservations = loadReservations()
    const table = DEMO_TABLES.find((t) => t.id === payload.tableId)
    if (!table) return Promise.reject(new Error('Table not found'))

    const conflict = reservations.some(
      (r) =>
        r.table_id === payload.tableId &&
        r.reservation_date === payload.date &&
        normalizeTime(r.reservation_time) === slotTime &&
        r.status !== 'Cancelled'
    )
    if (conflict) return Promise.reject(new Error('Table is not available for the selected date and time'))

    const row = {
      id: newId(),
      customer_name: payload.customerName,
      email: payload.email,
      phone: payload.phone,
      reservation_date: payload.date,
      reservation_time: slotTime,
      guests: payload.guests,
      table_id: payload.tableId,
      status: 'Pending',
      created_at: new Date().toISOString(),
      restaurant_tables: { table_number: table.table_number, capacity: table.capacity },
    }
    reservations.push(row)
    saveReservations(reservations)
    return Promise.resolve(row)
  },

  fetchReservationById(id) {
    const row = loadReservations().find((r) => r.id === id)
    if (!row) return Promise.resolve(null)
    const table = DEMO_TABLES.find((t) => t.id === row.table_id)
    return Promise.resolve({
      ...row,
      restaurant_tables: table
        ? { table_number: table.table_number, capacity: table.capacity }
        : null,
    })
  },

  fetchReservationsByEmail(email) {
    const list = loadReservations()
      .filter((r) => r.email.toLowerCase() === email.trim().toLowerCase())
      .sort((a, b) => {
        const d = b.reservation_date.localeCompare(a.reservation_date)
        return d !== 0 ? d : b.reservation_time.localeCompare(a.reservation_time)
      })
    return Promise.resolve(list)
  },

  cancelReservationByEmail(id, email) {
    const reservations = loadReservations()
    const index = reservations.findIndex(
      (r) =>
        r.id === id &&
        r.email.toLowerCase() === email.trim().toLowerCase() &&
        r.status !== 'Cancelled'
    )
    if (index === -1) return Promise.reject(new Error('Reservation not found or already cancelled'))
    reservations[index] = { ...reservations[index], status: 'Cancelled' }
    saveReservations(reservations)
    return Promise.resolve(reservations[index])
  },
}
