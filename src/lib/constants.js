export const RESTAURANT = {
  name: 'La Maison Dorée',
  tagline: 'Fine dining in the heart of the city',
  description:
    'Experience seasonal cuisine crafted from local ingredients, paired with an award-winning wine list. Our warm, elegant dining room is perfect for intimate dinners and celebrations alike.',
  address: '128 Culinary Avenue, Downtown',
  phone: '+1 (555) 234-5678',
  email: 'reservations@lamaisondoree.com',
  hours: {
    weekdays: '11:00 AM – 10:00 PM',
    weekend: '10:00 AM – 11:00 PM',
  },
  cuisine: 'Modern European',
}

export const RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Cancelled']

export const TIME_SLOTS = (() => {
  const slots = []
  for (let hour = 11; hour <= 22; hour++) {
    for (const minute of [0, 30]) {
      if (hour === 22 && minute === 30) continue
      const h = String(hour).padStart(2, '0')
      const m = String(minute).padStart(2, '0')
      slots.push(`${h}:${m}`)
    }
  }
  return slots
})()

export function formatTime12(time24) {
  if (!time24) return ''
  const [h, m] = time24.slice(0, 5).split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function minReservationDate() {
  return new Date().toISOString().slice(0, 10)
}

export function maxReservationDate() {
  const d = new Date()
  d.setMonth(d.getMonth() + 3)
  return d.toISOString().slice(0, 10)
}
