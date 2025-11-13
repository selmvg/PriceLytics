// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.208.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.3"

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
if (!SUPABASE_URL || !SERVICE_ROLE_KEY) throw new Error("Missing env")

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

const SHOPEE_ITEM_API = "https://shopee.ph/api/v4/item/get"

serve(async () => {
  const results: any[] = []

  const { data: products, error } = await supabase
    .from("products")
    .select("id, shop_id, item_id, is_active")
    .eq("is_active", true)

  if (error) {
    console.error("Fetch products error:", error)
    return new Response(JSON.stringify({ ok: false }), { status: 500 })
  }

  for (const p of products ?? []) {
    try {
      const res = await fetch(`${SHOPEE_ITEM_API}?itemid=${p.item_id}&shopid=${p.shop_id}`, {
        headers: {
          "User-Agent": UA,
          Accept: "application/json, text/plain, */*",
          Referer: "https://shopee.ph/",
          "Accept-Language": "en-US,en;q=0.9",
        },
        redirect: "follow",
      })
      if (!res.ok) throw new Error(`Shopee ${res.status}`)

      const json = await res.json()
      const item = json?.data?.item
      const raw = item?.price ?? item?.price_min ?? null
      const price = typeof raw === "number" ? raw / 100000 : null

      if (price !== null) {
        const { error: insertError } = await supabase.from("price_history").insert({
          product_id: p.id,
          price,
          currency: "PHP",
        })
        if (insertError) throw insertError
      } else {
        console.warn(`No price for product ${p.id}`)
      }

      results.push({ product_id: p.id, status: "ok" })
    } catch (e) {
      console.error(`Err product ${p.id}`, e)
      results.push({ product_id: p.id, status: "error", reason: String(e?.message ?? e) })
    }
  }

  return new Response(JSON.stringify({ ok: true, results }), {
    headers: { "Content-Type": "application/json" },
  })
})


