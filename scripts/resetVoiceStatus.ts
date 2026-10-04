import path from 'path'
import { config } from 'dotenv'
import { createClient } from '@supabase/supabase-js'

config({ path: path.resolve(process.cwd(), '.env.local') })

const DOCTOR_ID = process.env.TEST_DOCTOR_ID!

async function main() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data, error } = await supabase
    .from('doctor_profiles')
    .update({ voice_cloning_status: 'pending' })
    .eq('id', DOCTOR_ID)
    .select('id, voice_cloning_status')
    .single()

  if (error) {
    console.error('Reset failed:', error.message)
    process.exit(1)
  }
  console.log('Reset successful:', data)
}

main()
