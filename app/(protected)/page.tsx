import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import SignOutButton from '@/components/auth/SignOutButton'
import type { Database } from '@/lib/database.types'

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  return (
    <main className="flex min-h-screen flex-col gap-12 bg-zinc-50 px-6 py-16 font-sans text-zinc-950 dark:bg-black dark:text-zinc-100">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Signed in as</p>
          <p className="text-lg font-medium">{session.user.email ?? session.user.id}</p>
        </div>
        <SignOutButton />
      </header>

      <section className="rounded-3xl border border-zinc-200 bg-white p-10 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Welcome back to PriceLytics
        </h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-300">
          You are authenticated with Supabase. Replace this placeholder with your real dashboard
          when you are ready. For now, this page is gated and only visible to signed-in users.
        </p>
      </section>
    </main>
  )
}

