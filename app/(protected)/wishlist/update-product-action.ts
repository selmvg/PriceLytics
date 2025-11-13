"use server"

import { cookies } from "next/headers"
import { createServerActionClient } from "@supabase/auth-helpers-nextjs"

export async function updateProductDetails(
  productId: string,
  productName: string | null,
  imageUrl: string | null,
  price: number | null
) {
  const cookieStore = await cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore as any })

  try {
    // Update product name and image
    const { error: updateError } = await supabase
      .from("products")
      .update({
        product_name: productName || null,
        image_url: imageUrl || null,
      } as any)
      .eq("id", productId)

    if (updateError) {
      throw new Error(`Failed to update product: ${updateError.message}`)
    }

    // Insert price if provided
    if (price !== null && price > 0) {
      await supabase.from("price_history").insert({
        product_id: productId,
        price,
        currency: "PHP",
      })
    }

    return { ok: true }
  } catch (error) {
    console.error('Error updating product:', error)
    throw error instanceof Error ? error : new Error('Failed to update product details')
  }
}

