import { isSupabaseConfigured } from '../lib/supabase'

export default function ConfigBanner() {
  if (isSupabaseConfigured) return null

  return (
    <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-sm text-amber-950">
      Supabase is not configured. Copy <code className="font-mono">.env.example</code> to{' '}
      <code className="font-mono">.env</code> and add your project URL and anon key.
    </div>
  )
}
