import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Bell, ArrowRight } from 'lucide-react'

import { ENABLE_AUTH, MOCK_USER_ID } from '@/lib/auth-config'
import type { Database } from '@/lib/database.types'

type ProductWithAlert = {
  id: string
  product_name: string | null
  image_url: string | null
  product_url: string
  target_price: number | null
  current_price: number
}

async function getProductsWithAlerts(userId: string): Promise<ProductWithAlert[]> {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })

  // Get all products with target prices
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('*')
    .eq('user_id', userId)
    .not('target_price', 'is', null)
    .order('created_at', { ascending: false })

  if (productsError || !products) {
    return []
  }

  // Get latest prices and filter for alerts
  const alerts: ProductWithAlert[] = []

  for (const product of products) {
    if (!product.target_price) continue

    const { data: priceHistory } = await supabase
      .from('price_history')
      .select('price')
      .eq('product_id', product.id)
      .order('scraped_at', { ascending: false })
      .limit(1)
      .single()

    if (priceHistory && priceHistory.price <= product.target_price) {
      alerts.push({
        id: product.id,
        product_name: product.product_name,
        image_url: product.image_url,
        product_url: product.product_url,
        target_price: product.target_price,
        current_price: priceHistory.price,
      })
    }
  }

  return alerts
}

export default async function AlertsPage() {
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

  const alerts = await getProductsWithAlerts(userId)

  return (
    <div className="p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-black">
            Price Alerts
          </h1>
          <p className="mt-2 text-gray-600">
            Products that have reached or dropped below your target price
          </p>
        </div>

        <div className="mt-8">
          {alerts.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
              <Bell className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-4 text-lg font-medium text-black">
                No alerts at the moment
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Set target prices for your products in the{' '}
                <Link
                  href="/wishlist"
                  className="font-medium text-[#10B981] hover:underline"
                >
                  Wishlist
                </Link>{' '}
                to receive alerts when prices drop
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <Link
                  key={alert.id}
                  href={`/product/${alert.id}`}
                  className="group block rounded-xl border-2 border-[#10B981] bg-green-50 p-6 transition-all hover:border-[#10B981] hover:shadow-lg"
                >
                  <div className="flex items-start gap-4">
                    {alert.image_url ? (
                      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                        <Image
                          src={alert.image_url}
                          alt={alert.product_name || 'Product'}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                        <Bell className="h-8 w-8 text-[#10B981]" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-black group-hover:text-[#10B981]">
                            {alert.product_name || 'Unnamed Product'}
                          </h3>
                          <p className="mt-1 text-sm text-gray-600">
                            Target: ₱{alert.target_price?.toFixed(2)}
                          </p>
                        </div>
                        <ArrowRight className="h-5 w-5 flex-shrink-0 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-[#10B981]" />
                      </div>

                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-[#10B981]">
                          ₱{alert.current_price.toFixed(2)}
                        </span>
                        <span className="text-sm text-gray-600">
                          (₱{(alert.target_price! - alert.current_price).toFixed(2)} below target)
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
    </div>
  )
}

