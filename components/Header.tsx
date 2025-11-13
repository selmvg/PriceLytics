'use client'

import { Search, Bell, User } from 'lucide-react'

import AppearanceToggle from './AppearanceToggle'

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-black placeholder-gray-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
            />
          </div>
        </div>

        {/* Right side icons */}
        <div className="flex items-center gap-4">
          <AppearanceToggle />
          {/* Notifications */}
          <button
            className="relative rounded-lg p-2 text-black hover:bg-gray-100"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500"></span>
          </button>

          {/* User profile */}
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#10B981] text-white hover:opacity-90"
            aria-label="User profile"
          >
            <User className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  )
}
