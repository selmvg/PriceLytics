import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'

import PriceChart from '@/components/PriceChart'
import { ENABLE_AUTH, MOCK_USER_ID } from '@/lib/auth-config'
import type { Database } from '@/lib/database.types'

async function getProduct(productId: string, userId: string) {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })

  const { data: product, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .eq('user_id', userId)
    .single()

  if (error || !product) {
    return null
  }

  return product
}

async function getPriceHistory(productId: string) {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })

  const { data: priceHistory, error } = await supabase
    .from('price_history')
    .select('*')
    .eq('product_id', productId)
    .order('scraped_at', { ascending: true })

  if (error) {
    return []
  }

  return priceHistory || []
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let userId: string

  if (ENABLE_AUTH) {
    const cookieStore = await cookies()
    const supabase = createServerComponentClient<Database>({
      cookies: () => cookieStore as any,
    })
    
    // Use getUser() instead of getSession() - it's cached and reduces API calls
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect('/login')
    }

    userId = user.id
  } else {
    // Auth disabled - use mock user ID
    userId = MOCK_USER_ID
  }

  const product = await getProduct(id, userId)

  if (!product) {
    notFound()
  }

  const priceHistory = await getPriceHistory(id)

  const latestPrice = priceHistory.length > 0 ? priceHistory[priceHistory.length - 1].price : null
  const firstPrice = priceHistory.length > 0 ? priceHistory[0].price : null
  const priceChange = latestPrice && firstPrice ? latestPrice - firstPrice : null
  const priceChangePercent =
    latestPrice && firstPrice && firstPrice !== 0
      ? ((latestPrice - firstPrice) / firstPrice) * 100
      : null

  return (
    <div className="p-8">
        <div className="mb-8">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-[#10B981]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </Link>
          <h1 className="text-4xl font-bold tracking-tight text-black">
            {product.product_name || 'Product Details'}
          </h1>
        </div>

        <div className="mt-8 space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex flex-col gap-6 md:flex-row">
              {product.image_url ? (
                <div className="relative h-48 w-48 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                  <Image
                    src={product.image_url}
                    alt={product.product_name || 'Product'}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-48 w-48 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                  <span className="text-6xl">📦</span>
                </div>
              )}

              <div className="flex-1">
                <h2 className="text-2xl font-semibold text-black">
                  {product.product_name || 'Unnamed Product'}
                </h2>
                <a
                  href={product.product_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 block text-[#10B981] hover:underline"
                >
                  {product.product_url}
                </a>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-lg border border-gray-200 p-3">
                    <p className="text-sm text-gray-600">Current Price</p>
                    <p className="mt-1 text-2xl font-bold text-black">
                      {latestPrice !== null ? `₱${latestPrice.toFixed(2)}` : 'N/A'}
                    </p>
                  </div>
                  {priceChange !== null && (
                    <>
                      <div className="rounded-lg border border-gray-200 p-3">
                        <p className="text-sm text-gray-600">Price Change</p>
                        <p className="mt-1 text-2xl font-bold text-black">
                          {priceChange >= 0 ? '+' : ''}₱{priceChange.toFixed(2)}
                        </p>
                      </div>
                      {priceChangePercent !== null && (
                        <div className="rounded-lg border border-gray-200 p-3">
                          <p className="text-sm text-gray-600">Change %</p>
                          <p className="mt-1 text-2xl font-bold text-black">
                            {priceChangePercent >= 0 ? '+' : ''}
                            {priceChangePercent.toFixed(2)}%
                          </p>
                        </div>
                      )}
                    </>
                  )}
                  {product.target_price && (
                    <div className="rounded-lg border border-gray-200 p-3">
                      <p className="text-sm text-gray-600">Target Price</p>
                      <p className="mt-1 text-2xl font-bold text-black">
                        ₱{product.target_price.toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
                      product.is_active
                        ? 'bg-[#10B981] text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {product.is_active ? 'Active' : 'Paused'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-xl font-semibold text-black">Price History</h2>
            {priceHistory.length > 0 ? (
              <PriceChart data={priceHistory} />
            ) : (
              <p className="py-8 text-center text-gray-600">
                No price history available yet. The scraper will collect data once it runs.
              </p>
            )}
          </div>
        </div>
    </div>
  )
}

