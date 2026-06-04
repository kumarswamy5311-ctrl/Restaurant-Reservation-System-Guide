import { isDemoMode } from '../lib/demoStore'
import { isSupabaseConfigured } from '../lib/supabase'

export default function ConfigBanner() {
  if (isSupabaseConfigured) return null

  return (
    <div className="border-b border-amber-300 bg-amber-100 px-4 py-2.5 text-center text-sm text-amber-950">
      <strong>Demo mode</strong> — bookings are saved in this browser only. For production, add{' '}
      <code className="rounded bg-amber-200/80 px-1 font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
      <code className="rounded bg-amber-200/80 px-1 font-mono text-xs">VITE_SUPABASE_ANON_KEY</code>{' '}
      in{' '}
      <a
        href="https://vercel.com/aiml-team/restaurant-reservation-system-guide/settings/environment-variables"
        className="font-medium underline"
        target="_blank"
        rel="noreferrer"
      >
        Vercel environment variables
      </a>{' '}
      and redeploy.
      {isDemoMode() && (
        <span className="mt-1 block text-xs opacity-90">
          You can still test booking and My Reservations on this device.
        </span>
      )}
    </div>
  )
}
