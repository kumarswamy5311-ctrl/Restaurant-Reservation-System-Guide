import { demoApi, isDemoMode } from './demoStore'
import { formatApiError } from './errors'
import { supabase } from './supabase'

async function withSupabase(fn) {
  try {
    return await fn()
  } catch (err) {
    throw new Error(formatApiError(err))
  }
}

export async function fetchAllTables() {
  if (isDemoMode()) return demoApi.fetchAllTables()

  return withSupabase(async () => {
    const { data, error } = await supabase
      .from('restaurant_tables')
      .select('*')
      .order('table_number')

    if (error) throw error
    return data
  })
}

export async function fetchAvailableTables(date, time, guests) {
  if (isDemoMode()) return demoApi.fetchAvailableTables(date, time, guests)

  return withSupabase(async () => {
    const { data, error } = await supabase.rpc('get_available_tables', {
      p_date: date,
      p_time: time + ':00',
      p_guests: guests,
    })

    if (error) throw error
    return data
  })
}

export async function createReservation(payload) {
  if (isDemoMode()) return demoApi.createReservation(payload)

  return withSupabase(async () => {
    const { data, error } = await supabase.rpc('create_reservation', {
      p_customer_name: payload.customerName,
      p_email: payload.email,
      p_phone: payload.phone,
      p_date: payload.date,
      p_time: payload.time + ':00',
      p_guests: payload.guests,
      p_table_id: payload.tableId,
    })

    if (error) throw error

    const table = await fetchTableById(data.table_id)
    return { ...data, restaurant_tables: table }
  })
}

async function fetchTableById(tableId) {
  const { data, error } = await supabase
    .from('restaurant_tables')
    .select('table_number, capacity')
    .eq('id', tableId)
    .single()
  if (error) return null
  return data
}

export async function fetchReservationById(id) {
  if (isDemoMode()) return demoApi.fetchReservationById(id)

  return withSupabase(async () => {
    const { data, error } = await supabase.rpc('get_reservation_by_id', {
      reservation_id: id,
    })

    if (error) throw error
    if (!data) return null

    const table = await fetchTableById(data.table_id)
    return { ...data, restaurant_tables: table }
  })
}

export async function fetchReservationsByEmail(email) {
  if (isDemoMode()) return demoApi.fetchReservationsByEmail(email)

  return withSupabase(async () => {
    const { data, error } = await supabase.rpc('get_reservations_by_email', {
      customer_email: email.trim(),
    })

    if (error) throw error
    return data
  })
}

export async function cancelReservationByEmail(id, email) {
  if (isDemoMode()) return demoApi.cancelReservationByEmail(id, email)

  return withSupabase(async () => {
    const { data, error } = await supabase.rpc('cancel_reservation_by_email', {
      reservation_id: id,
      customer_email: email.trim(),
    })

    if (error) throw error
    return data
  })
}

export async function fetchAllReservations() {
  if (isDemoMode()) {
    throw new Error('Admin dashboard requires Supabase. Connect your database in Vercel environment variables.')
  }

  return withSupabase(async () => {
    const { data, error } = await supabase
      .from('reservations')
      .select('*, restaurant_tables(table_number, capacity)')
      .order('reservation_date', { ascending: false })
      .order('reservation_time', { ascending: false })

    if (error) throw error
    return data
  })
}

export async function updateReservationStatus(id, status) {
  if (isDemoMode()) {
    throw new Error('Admin dashboard requires Supabase.')
  }

  return withSupabase(async () => {
    const { data, error } = await supabase
      .from('reservations')
      .update({ status })
      .eq('id', id)
      .select('*, restaurant_tables(table_number, capacity)')
      .single()

    if (error) throw error
    return data
  })
}

export async function deleteReservation(id) {
  if (isDemoMode()) {
    throw new Error('Admin dashboard requires Supabase.')
  }

  return withSupabase(async () => {
    const { error } = await supabase.from('reservations').delete().eq('id', id)
    if (error) throw error
  })
}
