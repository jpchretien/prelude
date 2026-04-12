import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">MeDemo</h1>
      <p className="max-w-md text-muted-foreground">
        Meet your doctor before your appointment. AI-powered demos built on real
        physician communication styles.
      </p>
      <div className="flex gap-3">
        <Link href="/signup" className={cn(buttonVariants({ variant: 'default' }))}>
          Get started
        </Link>
        <Link href="/login" className={cn(buttonVariants({ variant: 'outline' }))}>
          Sign in
        </Link>
      </div>
    </div>
  )
}
