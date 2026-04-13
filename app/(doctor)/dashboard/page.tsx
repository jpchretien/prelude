import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PageTransition from '@/components/prelude/PageTransition'

export default async function DashboardPage() {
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
    <PageTransition>
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">Your profile is under review</h1>
          <p className="mt-2 text-muted-foreground">
            We&apos;re building your AI demo. We&apos;ll be in touch soon.
          </p>
        </div>
      </div>
    </PageTransition>
  )
}
