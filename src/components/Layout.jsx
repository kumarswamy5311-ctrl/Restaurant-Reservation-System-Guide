import { Link, Outlet } from 'react-router-dom'
import { RESTAURANT } from '../lib/constants'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-brand-200 bg-white/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="font-display text-xl font-semibold text-brand-800 sm:text-2xl">
            {RESTAURANT.name}
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-1 text-sm sm:gap-2 sm:text-base">
            <NavLink to="/">Home</NavLink>
            <NavLink to="/tables">Tables</NavLink>
            <NavLink to="/book">Book</NavLink>
            <NavLink to="/my-reservations">My Reservations</NavLink>
            <NavLink to="/admin" className="text-brand-600">
              Admin
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-brand-200 bg-brand-100/50 py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-stone-600 sm:px-6">
          <p className="font-display text-lg text-brand-800">{RESTAURANT.name}</p>
          <p className="mt-1">{RESTAURANT.address}</p>
          <p className="mt-1">
            {RESTAURANT.phone} · {RESTAURANT.email}
          </p>
        </div>
      </footer>
    </div>
  )
}

function NavLink({ to, children, className = '' }) {
  return (
    <Link
      to={to}
      className={`rounded-lg px-3 py-2 text-stone-700 transition hover:bg-brand-100 hover:text-brand-800 ${className}`}
    >
      {children}
    </Link>
  )
}
