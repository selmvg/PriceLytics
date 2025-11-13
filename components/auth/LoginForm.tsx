'use client'

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRouter } from 'next/navigation'
import { FormEvent, useState, useEffect } from 'react'

import type { Database } from '@/lib/database.types'

interface LoginFormProps {
  initialError?: string
}

export default function LoginForm({ initialError }: LoginFormProps) {
  const router = useRouter()
  const supabase = createClientComponentClient<Database>()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(initialError || null)
  const [message, setMessage] = useState<string | null>(null)

  // Handle initial error from URL params
  useEffect(() => {
    if (initialError) {
      setError(decodeURIComponent(initialError))
    }
  }, [initialError])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email || !password) {
      setError('Email and password are required.')
      return
    }

    // Prevent multiple simultaneous submissions
    if (loading) {
      return
    }

    setLoading(true)
    setError(null)
    setMessage(null)

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) {
        // Check for rate limit errors
        const errorMessage = signInError.message?.toLowerCase() || ''
        if (errorMessage.includes('rate limit') || errorMessage.includes('too many requests')) {
          setError(
            'Too many login attempts. Please wait a few minutes before trying again. If this persists, the rate limit will reset automatically.'
          )
        } else {
          setError(signInError.message || 'Invalid email or password. Please try again.')
        }
        setLoading(false)
        return
      }

      // Only redirect if we have a session
      if (data?.session) {
        setMessage('Signed in successfully. Redirecting…')
        // Use window.location for a clean redirect without multiple requests
        window.location.href = '/'
      } else {
        setError('Sign in failed. Please try again.')
        setLoading(false)
      }
    } catch (authError) {
      const failureMessage =
        authError instanceof Error ? authError.message : 'Something went wrong. Please try again.'
      setError(failureMessage)
      setLoading(false)
    }
  }

  return (
    <form className="mt-8 flex flex-col gap-6" onSubmit={handleSubmit}>
      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          required
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">
        Password
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          placeholder="••••••••"
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          required
        />
      </label>

      {(error || message) && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            error
              ? 'border border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200'
              : 'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200'
          }`}
        >
          {error ?? message}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white shadow transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 dark:focus:ring-offset-zinc-950"
      >
        {loading ? 'Signing in…' : 'Sign in'}
      </button>

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Don’t have an account?{' '}
        <button
          type="button"
          onClick={() => {
            router.push('/signup')
          }}
          className="font-medium text-blue-600 underline-offset-2 hover:underline dark:text-blue-300"
        >
          Create one
        </button>
      </p>
    </form>
  )
}

