import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'doctor') redirect('/browse')

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">Doctor Onboarding</h1>
        <p className="mt-2 text-muted-foreground">
          Welcome, Dr. {user.user_metadata?.full_name ?? user.email}. Onboarding form coming in Phase 2.
        </p>
      </div>
    </div>
  )
}
