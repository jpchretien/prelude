import { createServiceRoleClient, signStorageUrl } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const doctorId = searchParams.get('doctorId')
  if (!doctorId) return NextResponse.json({ url: null })

  const supabase = createServiceRoleClient()
  const { data } = await supabase
    .from('doctor_profiles')
    .select('photo_url')
    .eq('id', doctorId)
    .single()

  const url = await signStorageUrl(
    (data as { photo_url?: string | null })?.photo_url ?? null,
    3600
  )
  return NextResponse.json({ url })
}
