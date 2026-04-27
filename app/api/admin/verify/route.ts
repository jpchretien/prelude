import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/server'

const ADMIN_EMAIL = 'jack_attack07@icloud.com'

export async function POST(req: NextRequest) {
  // Auth check — only the admin email may call this
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { doctorId, action } = await req.json()
  if (!doctorId || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const serviceClient = createServiceRoleClient()

  if (action === 'approve') {
    await serviceClient
      .from('doctor_profiles')
      .update({ verification_status: 'verified', is_published: true })
      .eq('id', doctorId)
  } else {
    await serviceClient
      .from('doctor_profiles')
      .update({ verification_status: 'rejected', is_published: false })
      .eq('id', doctorId)
  }

  return NextResponse.json({ ok: true })
}
