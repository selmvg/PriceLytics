# Edge Functions Guide (Web Scraper)

This guide covers the Supabase Edge Function that scrapes Shopee prices daily.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Function Code](#function-code)
3. [Deployment](#deployment)
4. [Scheduling](#scheduling)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

## 🎯 Overview

The scraper is a Supabase Edge Function that:
- Runs daily at midnight UTC (via pg_cron)
- Fetches all active products from database
- Calls Shopee API to get current prices
- Saves prices to `price_history` table

## 📝 Function Code

**Location**: `supabase/functions/scrape-shopee/index.ts`

### What It Does

```typescript
1. Connect to Supabase (using service role key)
2. Fetch all active products (is_active = true)
3. For each product:
   a. Call Shopee API with shop_id and item_id
   b. Extract price from response
   c. Convert price (divide by 100000)
   d. Save to price_history table
4. Return results (success/error for each product)
```

### Key Features

- **Error Handling**: Continues even if one product fails
- **Service Role Key**: Bypasses RLS to access all products
- **Realistic Headers**: Mimics browser to avoid blocking

## 🚀 Deployment

### Method 1: Supabase CLI (Recommended)

```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Login
npx supabase login

# Link your project
npx supabase link --project-ref YOUR_PROJECT_REF

# Deploy the function
npx supabase functions deploy scrape-shopee
```

### Method 2: Supabase Dashboard

1. Go to Supabase Dashboard
2. Navigate to **Edge Functions**
3. Click **Create a new function**
4. Name it `scrape-shopee`
5. Copy code from `supabase/functions/scrape-shopee/index.ts`
6. Paste and deploy

### Environment Variables

The function automatically uses:
- `SUPABASE_URL` - Your project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key (auto-injected)

**No manual setup needed!**

## ⏰ Scheduling

### Setup pg_cron

1. **Enable Extensions** (in Supabase SQL Editor):
   ```sql
   CREATE EXTENSION IF NOT EXISTS pg_cron;
   CREATE EXTENSION IF NOT EXISTS pg_net;
   ```

2. **Schedule the Function**:
   ```sql
   SELECT cron.schedule(
     'scrape-shopee-daily',
     '0 0 * * *',  -- Daily at midnight UTC
     $$
       SELECT
         net.http_post(
           url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee',
           headers := jsonb_build_object(
             'Content-Type', 'application/json',
             'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY'
           ),
           body := '{}'::jsonb
         ) AS request_id;
     $$
   );
   ```

   **Replace**:
   - `YOUR_PROJECT_REF` - Your Supabase project reference
   - `YOUR_SERVICE_ROLE_KEY` - Your service role key (Settings → API)

### Cron Schedule Format

```
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6) (Sunday to Saturday)
│ │ │ │ │
* * * * *
```

**Examples**:
- `0 0 * * *` - Daily at midnight UTC
- `0 */6 * * *` - Every 6 hours
- `0 0 * * 0` - Weekly on Sunday at midnight

## 🧪 Testing

### Manual Test via SQL

```sql
SELECT
  net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY'
    ),
    body := '{}'::jsonb
  ) AS request_id;
```

### Check Function Logs

1. Go to Supabase Dashboard
2. Navigate to **Edge Functions** → **scrape-shopee**
3. Click **Logs** tab
4. View execution logs and errors

### Verify Results

```sql
-- Check if new prices were added
SELECT 
  ph.*,
  p.product_name
FROM price_history ph
JOIN products p ON p.id = ph.product_id
ORDER BY ph.scraped_at DESC
LIMIT 10;
```

## 🐛 Troubleshooting

### Function Not Running

**Check cron job**:
```sql
SELECT * FROM cron.job WHERE jobname = 'scrape-shopee-daily';
```

**Check if extensions are enabled**:
```sql
SELECT extname FROM pg_extension WHERE extname IN ('pg_cron', 'pg_net');
```

### 403 Errors from Shopee

**Cause**: Shopee is blocking requests.

**Solutions**:
- The function will log errors but continue
- Prices will be fetched when Shopee allows
- Consider adding delays between requests
- Use the manual refresh button in UI as fallback

### No Prices Being Saved

**Check**:
1. Are products `is_active = true`?
2. Do products have `shop_id` and `item_id`?
3. Check function logs for errors
4. Verify `price_history` table has `currency` and `scraped_at` columns

### Function Timeout

**Cause**: Too many products or slow API responses.

**Solution**:
- Add delays between requests
- Process in batches
- Increase function timeout (if possible)

## 📊 Monitoring

### Check Execution History

```sql
SELECT 
  jobid,
  jobname,
  schedule,
  active,
  last_run_started_at,
  last_run_status
FROM cron.job
WHERE jobname = 'scrape-shopee-daily';
```

### View Recent Prices

```sql
SELECT 
  p.product_name,
  ph.price,
  ph.currency,
  ph.scraped_at
FROM price_history ph
JOIN products p ON p.id = ph.product_id
WHERE ph.scraped_at > NOW() - INTERVAL '24 hours'
ORDER BY ph.scraped_at DESC;
```

## 🔧 Advanced Configuration

### Add Delays Between Requests

```typescript
for (const p of products ?? []) {
  // Add delay to avoid rate limiting
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // ... rest of code
}
```

### Update Product Details

To also update product names/images:

```typescript
// After fetching price
const { error: updateError } = await supabase
  .from("products")
  .update({
    product_name: item.name,
    image_url: pickImageUrl(item.images),
  })
  .eq("id", p.id)
```

## 📚 Related Files

- `supabase/functions/scrape-shopee/index.ts` - Function code
- `supabase/setup_cron.sql` - Cron setup script
- `app/api/shopee/item/route.ts` - Similar API proxy (for reference)

## 🚀 Next Steps

- [05-UI-Components.md](./05-UI-Components.md) - UI details
- [07-Common-Bugs.md](./07-Common-Bugs.md) - Troubleshooting

---

**Next**: [05-UI-Components.md](./05-UI-Components.md)

