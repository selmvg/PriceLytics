'use client'

import { Check } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'theme'
const LIGHT_THEME: Theme = 'light'
const DARK_THEME: Theme = 'dark'

const isBrowser = typeof window !== 'undefined'

function applyTheme(theme: Theme, persist = true) {
  if (!isBrowser) return

  const root = document.documentElement
  const body = document.body

  if (theme === DARK_THEME) {
    root.classList.add('dark')
    body.classList.add('dark')
  } else {
    root.classList.remove('dark')
    body.classList.remove('dark')
  }

  root.dataset.theme = theme
  body.dataset.theme = theme
  root.style.colorScheme = theme
  body.style.colorScheme = theme

  if (persist) {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }
}

function getInitialTheme(): Theme {
  if (!isBrowser) return LIGHT_THEME

  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null
  if (storedTheme === LIGHT_THEME || storedTheme === DARK_THEME) {
    return storedTheme
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  return prefersDark ? DARK_THEME : LIGHT_THEME
}

export default function AppearanceToggle() {
  const [mounted, setMounted] = useState(false)
  const [theme, setTheme] = useState<Theme>(LIGHT_THEME)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    if (!isBrowser) return

    setMounted(true)
    const initialTheme = getInitialTheme()
    setTheme(initialTheme)
    applyTheme(initialTheme, false)

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      const storedTheme = localStorage.getItem(THEME_STORAGE_KEY)
      if (storedTheme !== LIGHT_THEME && storedTheme !== DARK_THEME) {
        const nextTheme = event.matches ? DARK_THEME : LIGHT_THEME
        setTheme(nextTheme)
        applyTheme(nextTheme, false)
      }
    }

    mediaQuery.addEventListener('change', handleSystemThemeChange)
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange)
    }
  }, [])

  const handleThemeChange = useCallback(
    (nextTheme: Theme) => {
      setTheme(nextTheme)
      applyTheme(nextTheme)
      setIsMenuOpen(false)
    },
    []
  )

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((previous) => !previous)
  }, [])

  useEffect(() => {
    if (!isBrowser || !isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const lightSelected = useMemo(() => theme === LIGHT_THEME, [theme])
  const darkSelected = useMemo(() => theme === DARK_THEME, [theme])

  if (!mounted) {
    return null
  }

  return (
    <div className="relative">
      <button
        onClick={toggleMenu}
        className="rounded-lg p-2 text-[#154D57] transition-colors hover:bg-[#154D57]/10 dark:text-[#FEFAF7] dark:hover:bg-[#FEFAF7]/10"
        aria-label="Toggle appearance menu"
        aria-expanded={isMenuOpen}
        aria-haspopup="menu"
        type="button"
      >
        <div className="flex h-5 w-5 items-center justify-center rounded border border-[#154D57] dark:border-[#FEFAF7]">
          <div className="h-2.5 w-2.5 rounded-full bg-[#154D57] dark:bg-[#FEFAF7]" />
        </div>
      </button>

      {isMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsMenuOpen(false)}
          />
          <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-[#154D57] bg-white p-4 shadow-lg dark:border-[#FEFAF7] dark:bg-[#154D57]">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#154D57] opacity-70 dark:text-[#FEFAF7] dark:opacity-70">
              Appearance
            </h3>

            <div className="mb-4 flex gap-3">
              <button
                type="button"
                onClick={() => handleThemeChange(LIGHT_THEME)}
                className={`flex-1 rounded-lg p-3 transition-all ${
                  lightSelected
                    ? 'border-2 border-[#154D57]'
                    : 'border border-[#154D57]'
                }`}
              >
                <div className="mb-2 flex items-center justify-center">
                  <div className="h-16 w-16 rounded-lg border border-[#154D57] bg-white p-2">
                    <div className="h-full w-full rounded bg-white">
                      <div className="flex h-full flex-col gap-1 p-1.5">
                        <div className="h-1.5 w-8 rounded bg-[#154D57]" />
                        <div className="h-1.5 w-6 rounded bg-[#154D57] opacity-50" />
                        <div className="h-1.5 w-10 rounded bg-[#154D57]" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm font-medium text-[#154D57] dark:text-[#FEFAF7]">
                    Light
                  </span>
                  {lightSelected && (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#154D57] dark:bg-[#FEFAF7]">
                      <Check className="h-3 w-3 text-[#FEFAF7] dark:text-[#154D57]" />
                    </div>
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleThemeChange(DARK_THEME)}
                className={`flex-1 rounded-lg p-3 transition-all ${
                  darkSelected
                    ? 'border-2 border-[#154D57]'
                    : 'border border-[#154D57]'
                }`}
              >
                <div className="mb-2 flex items-center justify-center">
                  <div className="h-16 w-16 rounded-lg border border-[#FEFAF7] bg-[#154D57] p-2">
                    <div className="h-full w-full rounded bg-[#154D57]">
                      <div className="flex h-full flex-col gap-1 p-1.5">
                        <div className="h-1.5 w-8 rounded bg-[#FEFAF7]" />
                        <div className="h-1.5 w-6 rounded bg-[#FEFAF7] opacity-50" />
                        <div className="h-1.5 w-10 rounded bg-[#FEFAF7]" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm font-medium text-[#154D57] dark:text-[#FEFAF7]">
                    Dark
                  </span>
                  {darkSelected && (
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#154D57] dark:bg-[#FEFAF7]">
                      <Check className="h-3 w-3 text-[#FEFAF7] dark:text-[#154D57]" />
                    </div>
                  )}
                </div>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

