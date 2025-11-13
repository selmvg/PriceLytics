import { NextRequest, NextResponse } from "next/server"

const SHOPEE_ITEM_API = "https://shopee.ph/api/v4/item/get"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const shopid = searchParams.get("shopid")
  const itemid = searchParams.get("itemid")

  if (!shopid || !itemid) {
    return NextResponse.json({ error: "Missing shopid or itemid" }, { status: 400 })
  }

  const url = `${SHOPEE_ITEM_API}?itemid=${encodeURIComponent(itemid)}&shopid=${encodeURIComponent(shopid)}`

  // Use more realistic browser headers to avoid 403 errors
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "application/json",
      "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7",
      "Accept-Encoding": "gzip, deflate, br",
      "Referer": `https://shopee.ph/product/${shopid}/${itemid}`,
      "Origin": "https://shopee.ph",
      "Sec-Fetch-Dest": "empty",
      "Sec-Fetch-Mode": "cors",
      "Sec-Fetch-Site": "same-origin",
      "sec-ch-ua": '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"Windows"',
    },
    redirect: "follow",
  })

  if (!res.ok) {
    // Return the error response from Shopee so the caller can handle it
    const errorText = await res.text()
    try {
      const errorJson = JSON.parse(errorText)
      return NextResponse.json({ error: `Shopee error ${res.status}`, details: errorJson }, { status: res.status })
    } catch {
      return NextResponse.json({ error: `Shopee error ${res.status}`, details: errorText }, { status: res.status })
    }
  }

  const data = await res.json()
  return NextResponse.json(data, {
    headers: { "Cache-Control": "s-maxage=300, stale-while-revalidate=600" },
  })
}


