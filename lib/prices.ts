import { cookies } from "next/headers"
import { createServerActionClient } from "@supabase/auth-helpers-nextjs"
import { parseShopeeUrl } from "./shopee"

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

export async function addShopeeProduct(userId: string, productUrl: string) {
  const cookieStore = await cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore as any })

  const { shopId, itemId } = parseShopeeUrl(productUrl)

  // Try to fetch product details from Shopee API
  // If it fails, we'll still save the product and let the scraper fill in details later
  let product_name: string | null = null
  let image_url: string | null = null
  let price: number | null = null

  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const apiUrl = `${baseUrl}/api/shopee/item?shopid=${shopId}&itemid=${itemId}`
    
    const apiRes = await fetch(apiUrl, {
      cache: "no-store",
      headers: {
        "Accept": "application/json",
      },
    })
    
    if (apiRes.ok) {
      const json = await apiRes.json()
      const item: ItemMeta = json?.data?.item ?? {}
      product_name = (item as any)?.name ?? null
      image_url = pickImageUrl((item as any)?.images)
      const raw = (item as any)?.price ?? (item as any)?.price_min ?? null
      price = typeof raw === "number" ? raw / 100000 : null
    }
    // If API fails, we'll continue with null values - the scraper will fill them in later
  } catch (error) {
    // Silently fail - we'll save the product anyway and let the scraper handle it
    console.warn('Failed to fetch Shopee product details, will save URL only:', error)
  }

  // Check if product already exists
  // Note: We check by shop_id and item_id, but handle the case where columns might not exist
  const { data: existing, error: checkError } = await supabase
    .from("products")
    .select("id")
    .eq("user_id", userId)
    .eq("shop_id", shopId)
    .eq("item_id", itemId)
    .maybeSingle()

  // If check failed due to missing columns, throw helpful error
  if (checkError) {
    const errorMsg = checkError.message.toLowerCase()
    if (errorMsg.includes('column') && errorMsg.includes('does not exist')) {
      console.error('Schema check error:', checkError)
      throw new Error('Database schema error: The shop_id and item_id columns do not exist. Please run the migration script (supabase/fix_database_schema.sql) in your Supabase SQL Editor.')
    }
    // If it's a different error, log it but continue (might be a constraint error, etc.)
    console.warn('Check error (non-schema):', checkError)
  }

  let product
  if (existing) {
    // Update existing product
    // Use type assertion to bypass schema cache validation
    const { data: updated, error: updateError } = await supabase
      .from("products")
      .update({
        product_url: productUrl,
        product_name: product_name ?? null,
        image_url: image_url ?? null,
        is_active: true,
        shop_id: shopId,
        item_id: itemId,
      } as any)
      .eq("id", existing.id)
      .select("*")
      .single()
    
    if (updateError) {
      console.error('Update error:', updateError)
      throw new Error(`Failed to update product: ${updateError.message}`)
    }
    product = updated
  } else {
    // Insert new product
    // Use type assertion to bypass schema cache validation
    const { data: inserted, error: insertError } = await supabase
      .from("products")
      .insert({
        user_id: userId,
        product_url: productUrl,
        shop_id: shopId,
        item_id: itemId,
        product_name: product_name ?? null,
        image_url: image_url ?? null,
        is_active: true,
        selector_path: "", // Empty for Shopee products
      } as any)
      .select("*")
      .single()
    
    if (insertError) {
      console.error('Insert error:', insertError)
      // Provide helpful error message for missing columns
      const errorMsg = insertError.message.toLowerCase()
      if (errorMsg.includes('column') && errorMsg.includes('does not exist')) {
        throw new Error('Database schema error: The shop_id and item_id columns do not exist. Please run the migration script (supabase/fix_database_schema.sql) in your Supabase SQL Editor.')
      }
      // Show the actual error message
      throw new Error(`Failed to insert product: ${insertError.message}`)
    }
    product = inserted
  }

  if (price !== null) {
    const { error: priceError } = await supabase.from("price_history").insert({
      product_id: product.id,
      price,
      currency: "PHP",
    })
    
    if (priceError) {
      console.error('Price history insert error:', priceError)
      // If it's a missing column error, provide helpful message
      const errorMsg = priceError.message.toLowerCase()
      if (errorMsg.includes('column') && errorMsg.includes('does not exist')) {
        throw new Error('Database schema error: The currency or scraped_at column is missing from price_history table. Please run the migration script (supabase/fix_database_schema.sql) in your Supabase SQL Editor.')
      }
      // Don't throw for other price history errors - product was added successfully
      console.warn('Failed to insert price history, but product was added:', priceError.message)
    }
  }

  return product
}


