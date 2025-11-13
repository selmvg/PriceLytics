'use client'

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { User } from '@supabase/supabase-js'

import type { Database } from '@/lib/database.types'

interface SettingsFormProps {
  user: User
}

export default function SettingsForm({ user }: SettingsFormProps) {
  const router = useRouter()
  const supabase = createClientComponentClient<Database>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [email, setEmail] = useState(user.email || '')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleUpdateEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        email,
      })

      if (updateError) {
        throw updateError
      }

      setSuccess('Email update confirmation sent! Please check your new email.')
      router.refresh()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update email. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      setLoading(false)
      return
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (updateError) {
        throw updateError
      }

      setSuccess('Password updated successfully!')
      setPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to update password. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-4 text-xl font-semibold text-black">Account Information</h2>
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-600">User ID</p>
          <p className="mt-1 font-mono text-sm text-black">{user.id}</p>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold text-black">Update Email</h2>
        <form onSubmit={handleUpdateEmail} className="space-y-4">
          <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-black"
          >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-black focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || email === user.email}
            className="rounded-lg bg-[#10B981] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Updating...' : 'Update Email'}
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold text-black">Change Password</h2>
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label
              htmlFor="new_password"
              className="block text-sm font-medium text-black"
            >
              New Password
            </label>
            <input
              id="new_password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-black focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
              minLength={6}
            />
          </div>

          <div>
            <label
              htmlFor="confirm_password"
              className="block text-sm font-medium text-black"
            >
              Confirm New Password
            </label>
            <input
              id="confirm_password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-black focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !newPassword || !confirmPassword}
            className="rounded-lg bg-[#10B981] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {(error || success) && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            error
              ? 'border-red-500 bg-red-50 text-red-700'
              : 'border-[#10B981] bg-green-50 text-[#10B981]'
          }`}
        >
          {error || success}
        </div>
      )}
    </div>
  )
}

