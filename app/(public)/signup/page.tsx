import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import SignUpForm from '@/components/auth/SignUpForm'
import type { Database } from '@/lib/database.types'

export default async function SignUpPage() {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session) {
    redirect('/')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-black">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-10 shadow-lg dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Create your account</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Join PriceLytics in less than a minute. We will email you to confirm your address.
        </p>
        <SignUpForm />
      </div>
    </main>
  )
}

