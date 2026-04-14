import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server Component — cookie setting handled by middleware
          }
        },
      },
    }
  )
}

// Service role client — bypasses RLS. Server-side API routes only.
// Never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
export function createServiceRoleClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// Extract the storage object path from a Supabase public URL.
// Public URLs look like: .../storage/v1/object/public/doctor-media/<path>
export function extractStoragePath(publicUrl: string | null): string | null {
  if (!publicUrl) return null
  const marker = '/object/public/doctor-media/'
  const idx = publicUrl.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0])
}

// Generate a short-lived signed URL for a doctor-media storage object.
// expiresIn is in seconds (default 60).
export async function signStorageUrl(
  rawUrl: string | null,
  expiresIn = 60
): Promise<string | null> {
  if (!rawUrl) return null
  const path = extractStoragePath(rawUrl)
  if (!path) return null
  const client = createServiceRoleClient()
  const { data } = await client.storage
    .from('doctor-media')
    .createSignedUrl(path, expiresIn)
  return data?.signedUrl ?? null
}
