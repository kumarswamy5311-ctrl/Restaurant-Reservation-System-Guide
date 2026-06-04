import { isSupabaseConfigured } from './supabase'

export function formatApiError(err) {
  if (!isSupabaseConfigured) {
    return (
      'Database is not connected. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY ' +
      'in Vercel → Settings → Environment Variables, then redeploy. ' +
      '(Demo mode is active until then.)'
    )
  }

  const message = err?.message || String(err)

  if (message === 'Failed to fetch' || err?.name === 'TypeError') {
    return (
      'Cannot reach Supabase. Check your project URL and anon key, ensure the project is not paused, ' +
      'and run supabase/schema.sql in the Supabase SQL Editor.'
    )
  }

  if (message.includes('get_available_tables') || message.includes('create_reservation')) {
    return 'Database functions missing. Run supabase/schema.sql in your Supabase SQL Editor.'
  }

  return message
}
