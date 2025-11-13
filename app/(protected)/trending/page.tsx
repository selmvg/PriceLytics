import { Flame } from 'lucide-react'

export default function TrendingPage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black">Trending</h1>
        <p className="mt-2 text-gray-600">
          Coming soon - View trending products and price changes
        </p>
      </div>
      <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center">
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <Flame className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-4 text-lg font-medium text-black">
            Trending products coming soon!
          </p>
          <p className="mt-2 text-sm text-gray-600">
            This feature is under development. Check back later for exciting insights.
          </p>
        </div>
      </div>
    </div>
  )
}

