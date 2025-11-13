"use server"

import { cookies } from "next/headers"
import { createServerActionClient } from "@supabase/auth-helpers-nextjs"
import { parseShopeeUrl } from "@/lib/shopee"

type ItemMeta = {
  name?: string
  images?: string[]
  price?: number
  price_min?: number
  price_max?: number
}

function pickImageUrl(images?: string[]) {
  if (!images?.length) return null
  return `https://down-ph.img.susercontent.com/file/${images[0]}`
}

export async function refreshProductDetails(productId: string, productUrl: string) {
  const cookieStore = await cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore as any })

  try {
    const { shopId, itemId } = parseShopeeUrl(productUrl)

    // Fetch product details from Shopee API
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const apiUrl = `${baseUrl}/api/shopee/item?shopid=${shopId}&itemid=${itemId}`
    
    const apiRes = await fetch(apiUrl, {
      cache: "no-store",
      headers: {
        "Accept": "application/json",
      },
    })
    
    if (!apiRes.ok) {
      throw new Error(`Shopee API error: ${apiRes.status}`)
    }

    const json = await apiRes.json()
    const item: ItemMeta = json?.data?.item ?? {}
    const product_name = (item as any)?.name ?? null
    const image_url = pickImageUrl((item as any)?.images)
    const raw = (item as any)?.price ?? (item as any)?.price_min ?? null
    const price = typeof raw === "number" ? raw / 100000 : null

    // Update product details
    const { error: updateError } = await supabase
      .from("products")
      .update({
        product_name,
        image_url,
      } as any)
      .eq("id", productId)

    if (updateError) {
      throw new Error(`Failed to update product: ${updateError.message}`)
    }

    // Insert price if available
    if (price !== null) {
      await supabase.from("price_history").insert({
        product_id: productId,
        price,
        currency: "PHP",
      })
    }

    return { ok: true, product_name, price }
  } catch (error) {
    console.error('Error refreshing product:', error)
    throw error instanceof Error ? error : new Error('Failed to refresh product details')
  }
}

