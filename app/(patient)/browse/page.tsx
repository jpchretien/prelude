import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function BrowsePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'patient') redirect('/onboarding')

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">Browse Doctors</h1>
        <p className="mt-2 text-muted-foreground">
          Welcome, {user.user_metadata?.full_name ?? user.email}. Doctor listings coming in Phase 2.
        </p>
      </div>
    </div>
  )
}
