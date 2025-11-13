import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import type { Database } from './database.types'

/**
 * Get the current user session efficiently.
 * Uses getUser() which is cached, reducing API calls.
 * Redirects to login if no session exists.
 */
export async function getRequiredSession() {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })

  // Use getUser() instead of getSession() - it's cached and reduces API calls
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return { user, supabase }
}

/**
 * Get the current user session without redirecting.
 * Returns null if no session exists.
 */
export async function getOptionalSession() {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user ? { user, supabase } : null
}

