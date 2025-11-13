"use server"

import { cookies } from "next/headers"
import { createServerActionClient } from "@supabase/auth-helpers-nextjs"
import { addShopeeProduct } from "@/lib/prices"
import { ENABLE_AUTH, MOCK_USER_ID } from "@/lib/auth-config"

export async function addProductAction(formData: FormData) {
  const url = String(formData.get("product_url") ?? "")
  const targetPriceStr = formData.get("target_price")?.toString()
  
  if (!url) throw new Error("Missing product_url")

  const cookieStore = await cookies()
  const supabase = createServerActionClient({ cookies: () => cookieStore as any })

  let userId: string
  
  if (ENABLE_AUTH) {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")
    userId = user.id
  } else {
    // Auth disabled - use mock user ID
    userId = MOCK_USER_ID
  }

  try {
    const product = await addShopeeProduct(userId, url)
    
    // Update target price if provided
    if (targetPriceStr) {
      const targetPrice = parseFloat(targetPriceStr)
      if (!isNaN(targetPrice)) {
        const { error: updateError } = await supabase
          .from("products")
          .update({ target_price: targetPrice })
          .eq("id", product.id)
        
        if (updateError) {
          console.error('Failed to update target price:', updateError)
          // Don't throw - product was added successfully
        }
      }
    }
    
    return { ok: true, product }
  } catch (error) {
    // Log the full error for debugging
    console.error('Error in addProductAction:', error)
    
    // Provide a more helpful error message
    if (error instanceof Error) {
      // Only show schema error if it's actually a schema-related error
      const errorMsg = error.message.toLowerCase()
      if (errorMsg.includes('column') && errorMsg.includes('does not exist')) {
        throw new Error('Database schema error: Please run the database migration script (supabase/fix_database_schema.sql) in your Supabase SQL Editor.')
      }
      // Throw the original error so we can see what's actually wrong
      throw error
    }
    throw new Error('Failed to add product: ' + String(error))
  }
}


