import { Link } from 'react-router-dom'
import { RESTAURANT } from '../lib/constants'

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,_#fff_0%,_transparent_50%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="text-brand-200 text-sm uppercase tracking-widest">{RESTAURANT.cuisine}</p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
            {RESTAURANT.name}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-brand-100">{RESTAURANT.tagline}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/book"
              className="rounded-lg bg-white px-6 py-3 font-medium text-brand-900 shadow transition hover:bg-brand-50"
            >
              Reserve a Table
            </Link>
            <Link
              to="/tables"
              className="rounded-lg border border-white/40 px-6 py-3 font-medium text-white transition hover:bg-white/10"
            >
              View Tables
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-3xl text-brand-900">About Us</h2>
            <p className="mt-4 text-stone-600 leading-relaxed">{RESTAURANT.description}</p>
          </div>
          <div className="rounded-2xl border border-brand-200 bg-white p-8 shadow-sm">
            <h2 className="font-display text-2xl text-brand-900">Visit Us</h2>
            <dl className="mt-6 space-y-4 text-stone-600">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Address
                </dt>
                <dd className="mt-1">{RESTAURANT.address}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Phone
                </dt>
                <dd className="mt-1">{RESTAURANT.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Email
                </dt>
                <dd className="mt-1">{RESTAURANT.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  Hours
                </dt>
                <dd className="mt-1">
                  Mon–Fri: {RESTAURANT.hours.weekdays}
                  <br />
                  Sat–Sun: {RESTAURANT.hours.weekend}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="bg-brand-100/60 border-y border-brand-200">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 text-center">
          <h2 className="font-display text-2xl text-brand-900">Ready to dine with us?</h2>
          <p className="mt-2 text-stone-600">
            Browse our tables, pick a date and time, and confirm your reservation in minutes.
          </p>
          <Link
            to="/book"
            className="mt-6 inline-block rounded-lg bg-brand-700 px-8 py-3 font-medium text-white transition hover:bg-brand-800"
          >
            Book Now
          </Link>
        </div>
      </section>
    </>
  )
}
