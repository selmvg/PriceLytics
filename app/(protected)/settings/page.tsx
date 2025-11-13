import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { User } from '@supabase/supabase-js'

import SettingsForm from '@/components/SettingsForm'
import { ENABLE_AUTH, MOCK_USER_ID } from '@/lib/auth-config'
import type { Database } from '@/lib/database.types'

export default async function SettingsPage() {
  let user: User

  if (ENABLE_AUTH) {
    const cookieStore = await cookies()
    const supabase = createServerComponentClient<Database>({
      cookies: () => cookieStore as any,
    })
    
    // Use getUser() instead of getSession() - it's cached and reduces API calls
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      redirect('/login')
    }

    user = authUser
  } else {
    // Auth disabled - use mock user
    user = {
      id: MOCK_USER_ID,
      email: 'dev@example.com',
      app_metadata: {},
      user_metadata: {},
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    } as User
  }

  return (
    <div className="p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-black">
            Settings
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your account settings and preferences
            {!ENABLE_AUTH && (
              <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                Auth Disabled (Dev Mode)
              </span>
            )}
          </p>
        </div>

        <div className="mt-8">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <SettingsForm user={user} />
          </div>
        </div>
    </div>
  )
}

