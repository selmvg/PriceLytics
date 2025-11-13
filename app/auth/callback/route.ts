import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import type { NextRequest } from 'next/server'
import type { Database } from '@/lib/database.types'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const error = requestUrl.searchParams.get('error')
  const errorDescription = requestUrl.searchParams.get('error_description')

  // Handle OAuth errors
  if (error) {
    console.error('OAuth error:', error, errorDescription)
    return NextResponse.redirect(
      `${requestUrl.origin}/login?error=${encodeURIComponent(errorDescription || error)}`
    )
  }

  if (code) {
    try {
      const cookieStore = await cookies()
      const supabase = createRouteHandlerClient<Database>({
        cookies: () => cookieStore as any,
      })

      // Check if we already have a session to avoid duplicate exchanges
      const {
        data: { session: existingSession },
      } = await supabase.auth.getSession()

      if (existingSession) {
        // Already authenticated, redirect immediately
        return NextResponse.redirect(requestUrl.origin)
      }

      // Exchange code for session with error handling
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

      if (exchangeError) {
        console.error('Session exchange error:', exchangeError)
        // Check for rate limit errors
        if (exchangeError.message?.toLowerCase().includes('rate limit')) {
          return NextResponse.redirect(
            `${requestUrl.origin}/login?error=${encodeURIComponent('Rate limit reached. Please wait a moment and try again.')}`
          )
        }
        return NextResponse.redirect(
          `${requestUrl.origin}/login?error=${encodeURIComponent(exchangeError.message || 'Authentication failed')}`
        )
      }
    } catch (err) {
      console.error('Unexpected error in auth callback:', err)
      return NextResponse.redirect(
        `${requestUrl.origin}/login?error=${encodeURIComponent('An unexpected error occurred. Please try again.')}`
      )
    }
  }

  // URL to redirect to after sign in process completes
  return NextResponse.redirect(requestUrl.origin)
}