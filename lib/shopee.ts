export type ShopeeIds = { shopId: number; itemId: number }

export function parseShopeeUrl(url: string): ShopeeIds {
  const normalized = url.trim()

  // Pattern 1: /product/{shopId}/{itemId} (most common)
  // Examples:
  // - https://shopee.ph/product/1146036267/19987106314
  // - https://shopee.ph/product/1146036267/19987106314?sp_atk=...
  // - https://www.shopee.ph/product/1146036267/19987106314
  let match = /\/product\/(\d+)\/(\d+)/i.exec(normalized)
  if (match) {
    return { shopId: Number(match[1]), itemId: Number(match[2]) }
  }

  // Pattern 2: -i.{shopId}.{itemId} or /i.{shopId}.{itemId} (alternative format)
  // Examples:
  // - https://shopee.ph/Samsung-Galaxy-A56-5G-i.57465664.26576930102
  // - https://shopee.ph/some-product-name-i.1146036267.19987106314
  // - https://shopee.ph/product/i.1146036267.19987106314
  match = /[-\/]i\.(\d+)\.(\d+)/i.exec(normalized)
  if (match) {
    return { shopId: Number(match[1]), itemId: Number(match[2]) }
  }
  
  // Pattern 2b: Just i.{shopId}.{itemId} (without prefix)
  match = /\bi\.(\d+)\.(\d+)/i.exec(normalized)
  if (match) {
    return { shopId: Number(match[1]), itemId: Number(match[2]) }
  }

  // Pattern 3: Query parameters (sometimes URLs have shopid and itemid as params)
  // Example: https://shopee.ph/some-url?shopid=1146036267&itemid=19987106314
  try {
    const urlObj = new URL(normalized)
    const shopIdParam = urlObj.searchParams.get('shopid') || urlObj.searchParams.get('shop_id')
    const itemIdParam = urlObj.searchParams.get('itemid') || urlObj.searchParams.get('item_id')
    if (shopIdParam && itemIdParam) {
      return { shopId: Number(shopIdParam), itemId: Number(itemIdParam) }
    }
  } catch {
    // Not a valid URL, continue to other patterns
  }

  // Pattern 4: Extract from any numeric pairs that look like shop/item IDs
  // This is a fallback for edge cases
  const allNumbers = normalized.match(/\d{8,}/g) // Match sequences of 8+ digits
  if (allNumbers && allNumbers.length >= 2) {
    // Take the last two long number sequences as shopId and itemId
    const shopId = Number(allNumbers[allNumbers.length - 2])
    const itemId = Number(allNumbers[allNumbers.length - 1])
    if (shopId > 0 && itemId > 0) {
      return { shopId, itemId }
    }
  }

  throw new Error(`Unable to extract shopId/itemId from Shopee URL: ${url}`)
}


