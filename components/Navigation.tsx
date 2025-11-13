'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Heart, Bell, Settings } from 'lucide-react'
import SignOutButton from './auth/SignOutButton'
import { ENABLE_AUTH } from '@/lib/auth-config'

const navItems = [
  { href: '/', label: 'Overview', icon: Home },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/alerts', label: 'Alerts', icon: Bell },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/50 p-1.5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/50">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        )
      })}
      {ENABLE_AUTH && (
        <div className="ml-auto">
          <SignOutButton />
        </div>
      )}
    </nav>
  )
}

