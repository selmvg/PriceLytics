'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useEffect, useState } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import type { Database } from '@/lib/database.types'

type Product = {
  id: string
  product_name: string | null
  image_url: string | null
  product_url: string
  is_active: boolean
  latest_price: number | null
}

interface ProductChartCardProps {
  product: Product
}

export default function ProductChartCard({ product }: ProductChartCardProps) {
  const [priceHistory, setPriceHistory] = useState<Array<{ price: number; scraped_at: string }>>([])
  const [loading, setLoading] = useState(true)
  const [isDark, setIsDark] = useState(false)
  const supabase = createClientComponentClient<Database>()

  useEffect(() => {
    // Check if dark mode is active
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'))
    }
    checkDarkMode()
    
    // Watch for dark mode changes
    const observer = new MutationObserver(checkDarkMode)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    async function fetchPriceHistory() {
      try {
        const { data, error } = await supabase
          .from('price_history')
          .select('price, scraped_at')
          .eq('product_id', product.id)
          .order('scraped_at', { ascending: true })
          .limit(10)

        if (error) throw error
        setPriceHistory(data || [])
      } catch (error) {
        console.error('Error fetching price history:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPriceHistory()
  }, [product.id, supabase])

  const chartData = priceHistory.map((item) => ({
    date: new Date(item.scraped_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    price: item.price,
  }))

  return (
    <Link
      href={`/product/${product.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:shadow-lg hover:border-[#10B981]"
    >
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            {product.image_url ? (
              <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                <Image
                  src={product.image_url}
                  alt={product.product_name || 'Product'}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                <span className="text-xl">📦</span>
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold text-black group-hover:text-[#10B981]">
                {product.product_name || 'Unnamed Product'}
              </h3>
              {product.latest_price !== null && (
                <p className="mt-1 text-lg font-bold text-black">
                  ₱{product.latest_price.toFixed(2)}
                </p>
              )}
            </div>
          </div>
          <ArrowRight className="h-5 w-5 flex-shrink-0 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-[#10B981]" />
        </div>

        {loading ? (
          <div className="h-32 flex items-center justify-center">
            <p className="text-sm text-gray-600">Loading chart...</p>
          </div>
        ) : chartData.length > 0 ? (
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <defs>
                  <linearGradient id={`gradient-${product.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200" />
                <XAxis
                  dataKey="date"
                  className="text-xs text-gray-600"
                  tick={{ fill: '#6B7280', fontSize: 10 }}
                />
                <YAxis
                  className="text-xs text-gray-600"
                  tick={{ fill: '#6B7280', fontSize: 10 }}
                  tickFormatter={(value) => `₱${value}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    padding: '8px',
                    color: '#000000',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#10B981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center">
            <p className="text-sm text-gray-600">No price data yet</p>
          </div>
        )}
      </div>
    </Link>
  )
}

