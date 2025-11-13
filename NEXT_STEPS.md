# Next Steps: Complete Shopee Price Tracker Setup

Follow these steps in order to complete your Shopee Price Tracker setup:

## Step 1: Fix Database Schema ✅

**Run this SQL in your Supabase SQL Editor:**

Open `supabase/fix_price_history.sql` and run it, OR run this:

```sql
-- Add currency column
ALTER TABLE price_history
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'PHP';

-- Add scraped_at column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public'
    AND table_name = 'price_history' 
    AND column_name = 'scraped_at'
  ) THEN
    ALTER TABLE price_history
    ADD COLUMN scraped_at TIMESTAMPTZ DEFAULT NOW();
  END IF;
END $$;

-- Create index
DROP INDEX IF EXISTS idx_price_history_product_time;
CREATE INDEX idx_price_history_product_time 
ON price_history (product_id, scraped_at DESC);
```

## Step 2: Enable Extensions in Supabase Dashboard 🔧

1. Go to your **Supabase Dashboard**
2. Navigate to **Database** → **Extensions**
3. Enable these extensions:
   - ✅ `pg_cron` (for scheduling)
   - ✅ `pg_net` (for HTTP requests from PostgreSQL)

## Step 3: Deploy the Edge Function 🚀

You have two options:

### Option A: Using Supabase CLI (Recommended)

```bash
# Make sure you're logged in
npx supabase login

# Link your project (if not already linked)
npx supabase link --project-ref YOUR_PROJECT_REF

# Deploy the function
npx supabase functions deploy scrape-shopee
```

### Option B: Using Supabase Dashboard

1. Go to **Edge Functions** in your Supabase Dashboard
2. Click **Create a new function**
3. Name it `scrape-shopee`
4. Copy the contents from `supabase/functions/scrape-shopee/index.ts`
5. Paste and deploy

## Step 4: Set Up Database Schema & Schedule ⏰

**Run this SQL in your Supabase SQL Editor:**

Open `supabase/setup_cron.sql` and:

1. **Find your project reference:**
   - Go to **Settings** → **API** → **Project URL**
   - Example: `https://abcdefghijklmnop.supabase.co` → project ref is `abcdefghijklmnop`

2. **Replace `YOUR_PROJECT_REF`** in the SQL script with your actual project ref (line 94)

3. **Run the entire script** in your Supabase SQL Editor

The script will:
- Add `shop_id` and `item_id` columns to products
- Add `currency` column to price_history
- Create necessary indexes
- Schedule the scraper to run daily at midnight UTC

## Step 5: Verify Everything Works ✅

### Test the Edge Function Manually

```bash
# Replace with your actual values
curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json"
```

Or test from your Next.js app by adding a Shopee product URL in the Wishlist page.

### Verify the Cron Schedule

Run this SQL to check:

```sql
SELECT jobname, schedule, command 
FROM cron.job 
WHERE jobname = 'scrape-shopee-daily';
```

You should see your scheduled job.

## Step 6: Test Adding a Shopee Product 🛍️

1. Go to your **Wishlist** page in your Next.js app
2. Paste a Shopee product URL (e.g., `https://shopee.ph/product/123456/789012`)
3. Click **Add Product**
4. The product should be added with its initial price
5. Wait for the next scheduled run (or trigger it manually) to see price updates

## Troubleshooting 🔍

### If pg_cron is not available:
- Contact Supabase Support to enable it
- Or use an external cron service (Vercel Cron, GitHub Actions, etc.)

### If the Edge Function fails:
- Check the **Edge Functions** logs in Supabase Dashboard
- Verify `SUPABASE_SERVICE_ROLE_KEY` is set correctly
- Make sure products have `shop_id` and `item_id` values

### To manually trigger the scraper:
```sql
-- Call the function directly
SELECT net.http_post(
  url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY'
  ),
  body := '{}'::jsonb
);
```

## Summary Checklist

- [ ] Fixed `scraped_at` column in database
- [ ] Enabled `pg_cron` extension
- [ ] Enabled `pg_net` extension
- [ ] Deployed `scrape-shopee` Edge Function
- [ ] Ran `setup_cron.sql` with your project ref
- [ ] Verified cron schedule exists
- [ ] Tested adding a Shopee product
- [ ] Verified price scraping works

Once all steps are complete, your Shopee Price Tracker will automatically scrape prices daily at midnight UTC! 🎉

