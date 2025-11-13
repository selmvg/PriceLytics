import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'

import type { NextRequest } from 'next/server'
import type { Database } from '@/lib/database.types'

import { ENABLE_AUTH } from '@/lib/auth-config'

export default async function proxy(request: NextRequest) {
  const response = NextResponse.next()

  // Skip auth middleware if auth is disabled
  if (!ENABLE_AUTH) {
    return response
  }

  try {
    const supabase = createMiddlewareClient<Database>({ req: request, res: response })

    // Refresh session - this is necessary for Supabase auth to work properly
    // The Supabase client handles caching internally to minimize API calls
    await supabase.auth.getSession()
  } catch (error) {
    // Silently handle errors in middleware to avoid breaking the request
    // Rate limit errors will be handled at the page level
    if (process.env.NODE_ENV === 'development') {
      console.error('Middleware auth error:', error)
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}

