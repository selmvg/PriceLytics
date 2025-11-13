import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, TrendingDown, TrendingUp, Package } from 'lucide-react'

import StatCard from '@/components/StatCard'
import ProductChartCard from '@/components/ProductChartCard'
import { ENABLE_AUTH, MOCK_USER_ID } from '@/lib/auth-config'
import type { Database } from '@/lib/database.types'

type ProductWithPrice = {
  id: string
  product_name: string | null
  image_url: string | null
  product_url: string
  is_active: boolean
  latest_price: number | null
  previous_price: number | null
  price_change: number | null
  highest_price: number | null
}

async function getProductsWithLatestPrices(userId: string): Promise<ProductWithPrice[]> {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })

  // Get all products for the user
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (productsError || !products) {
    return []
  }

  // Get price history for each product
  const productsWithPrices: ProductWithPrice[] = await Promise.all(
    products.map(async (product) => {
      const { data: priceHistory } = await supabase
        .from('price_history')
        .select('price, scraped_at')
        .eq('product_id', product.id)
        .order('scraped_at', { ascending: false })

      const latestPrice = priceHistory?.[0]?.price ?? null
      const previousPrice = priceHistory?.[1]?.price ?? null
      const priceChange =
        latestPrice && previousPrice ? latestPrice - previousPrice : null
      
      // Get highest price
      const allPrices = priceHistory?.map(p => p.price) || []
      const highestPrice = allPrices.length > 0 ? Math.max(...allPrices) : null

      return {
        id: product.id,
        product_name: product.product_name,
        image_url: product.image_url,
        product_url: product.product_url,
        is_active: product.is_active,
        latest_price: latestPrice,
        previous_price: previousPrice,
        price_change: priceChange,
        highest_price: highestPrice,
      }
    })
  )

  return productsWithPrices
}

function calculateStats(products: ProductWithPrice[]) {
  const activeProducts = products.filter(p => p.is_active)
  const productsWithPriceData = products.filter(p => p.latest_price !== null && p.highest_price !== null)
  
  // Total price drop (sum of all price drops from highest to current)
  const totalPriceDrop = productsWithPriceData.reduce((sum, product) => {
    if (product.highest_price && product.latest_price) {
      return sum + (product.highest_price - product.latest_price)
    }
    return sum
  }, 0)

  // Price drop this month (simplified - using price_change if available)
  const thisMonthDrop = products.reduce((sum, product) => {
    if (product.price_change && product.price_change < 0) {
      return sum + Math.abs(product.price_change)
    }
    return sum
  }, 0)

  // Average price drop percentage
  const avgPriceDrop = productsWithPriceData.length > 0
    ? productsWithPriceData.reduce((sum, product) => {
        if (product.highest_price && product.latest_price && product.highest_price > 0) {
          const dropPercent = ((product.highest_price - product.latest_price) / product.highest_price) * 100
          return sum + dropPercent
        }
        return sum
      }, 0) / productsWithPriceData.length
    : 0

  // New products this week (simplified - just count active products)
  const newThisWeek = activeProducts.length

  return {
    totalPriceDrop,
    thisMonthDrop,
    activeProducts: activeProducts.length,
    newThisWeek,
    avgPriceDrop,
  }
}

export default async function OverviewPage() {
  let userId: string

  if (ENABLE_AUTH) {
    const cookieStore = await cookies()
    const supabase = createServerComponentClient<Database>({
      cookies: () => cookieStore as any,
    })
    
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect('/login')
    }

    userId = user.id
  } else {
    userId = MOCK_USER_ID
  }

  const products = await getProductsWithLatestPrices(userId)
  const stats = calculateStats(products)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black">Overview</h1>
      </div>

      {/* Stat Cards */}
      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Price Drop"
          value={`$${stats.totalPriceDrop.toFixed(2)}`}
          subtitle={`$${stats.thisMonthDrop.toFixed(2)} this month`}
          subtitleColor="orange"
          icon={TrendingDown}
          iconBgColor="bg-[#10B981]"
        />
        <StatCard
          title="Active Products"
          value={stats.activeProducts.toString()}
          subtitle={`${stats.newThisWeek} new this week`}
          subtitleColor="green"
          icon={Package}
          iconBgColor="bg-[#10B981]"
        />
        <StatCard
          title="Avg. Price Drop"
          value={`${stats.avgPriceDrop.toFixed(1)}%`}
          subtitle="vs highest price"
          subtitleColor="orange"
          icon={TrendingDown}
          iconBgColor="bg-[#10B981]"
        />
      </div>

      {/* Tracked Products */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-black">Tracked Products</h2>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-lg font-medium text-gray-600">
            No products tracked yet
          </p>
          <p className="mt-2 text-sm text-gray-600">
            Add your first product in the{' '}
            <Link
              href="/wishlist"
              className="font-medium text-[#10B981] hover:underline"
            >
              Wishlist
            </Link>{' '}
            to get started
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {products.slice(0, 6).map((product) => (
            <ProductChartCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
