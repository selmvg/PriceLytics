'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, TrendingUp, Heart, Bell, Settings, LogOut } from 'lucide-react'
import SignOutButton from './auth/SignOutButton'
import { ENABLE_AUTH } from '@/lib/auth-config'

const navItems = [
  { href: '/', label: 'Overview', icon: LayoutGrid },
  { href: '/trending', label: 'Trending', icon: TrendingUp },
  { href: '/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/alerts', label: 'Alerts', icon: Bell },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-gray-200 bg-white">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#10B981]">
            <LayoutGrid className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-black">PriceLytics</h1>
            <p className="text-xs text-gray-600">Dashboard</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#10B981] text-white shadow-sm'
                    : 'text-black hover:bg-[#10B981]/10'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-gray-200 px-3 py-4">
          <Link
            href="/settings"
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              pathname === '/settings'
                ? 'bg-[#10B981] text-white shadow-sm'
                : 'text-black hover:bg-[#10B981]/10'
            }`}
          >
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </Link>
          {ENABLE_AUTH && (
            <div className="mt-2">
              <SignOutButton />
            </div>
          )}
          {!ENABLE_AUTH && (
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-black transition-colors hover:bg-[#10B981]/10"
              disabled
            >
              <LogOut className="h-5 w-5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}

