import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import AddProductForm from '@/components/AddProductForm'
import ProductList from '@/components/ProductList'
import { ENABLE_AUTH, MOCK_USER_ID } from '@/lib/auth-config'
import type { Database } from '@/lib/database.types'

async function getProducts(userId: string) {
  const cookieStore = await cookies()
  const supabase = createServerComponentClient<Database>({
    cookies: () => cookieStore as any,
  })

  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    return []
  }

  // Fetch latest price for each product
  const productsWithPrices = await Promise.all(
    (products || []).map(async (product) => {
      const { data: latestPrice } = await supabase
        .from('price_history')
        .select('price')
        .eq('product_id', product.id)
        .order('scraped_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      return {
        ...product,
        latest_price: latestPrice?.price ?? null,
      }
    })
  )

  return productsWithPrices
}

export default async function WishlistPage() {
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

  const products = await getProducts(userId)

  return (
    <div className="p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-black">
            Wishlist
          </h1>
          <p className="mt-2 text-gray-600">
            Add and manage Shopee products you want to track
          </p>
        </div>

        <div className="mt-8 space-y-8">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-xl font-semibold text-black">
              Add New Product
            </h2>
            <AddProductForm userId={userId} />
          </div>

          <div>
            <h2 className="mb-4 text-xl font-semibold text-black">
              Your Products ({products.length})
            </h2>
            <ProductList products={products} />
          </div>
        </div>
    </div>
  )
}

