import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import OnboardingForm from '@/components/onboarding/OnboardingForm'
import PageTransition from '@/components/prelude/PageTransition'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'doctor') redirect('/browse')

  // If they already completed onboarding, send them to dashboard
  const { data: doctorProfile } = await supabase
    .from('doctor_profiles')
    .select('onboarding_completed')
    .eq('user_id', user.id)
    .single()

  if (doctorProfile?.onboarding_completed) redirect('/dashboard')

  const fullName = profile?.full_name ?? user.user_metadata?.full_name ?? ''

  return (
    <PageTransition>
      <OnboardingForm
        userId={user.id}
        initialFullName={fullName}
      />
    </PageTransition>
  )
}
