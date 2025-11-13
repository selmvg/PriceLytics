# How to Set Up pg_cron for Shopee Scraper

## The Problem

You're seeing an error like:
```
ERROR: 42601: syntax error at or near "import"
```

This happens when you try to embed TypeScript/Deno code directly in SQL. **Edge Functions are separate from SQL** - you need to call them via HTTP.

## The Solution

Use `pg_net` to make an HTTP POST request to your Edge Function endpoint. Here's how:

## Step-by-Step Setup

### 1. Get Your Credentials

**Project Reference:**
- Go to **Supabase Dashboard** → **Settings** → **API**
- Look at **Project URL**: `https://abcdefghijklmnop.supabase.co`
- Your project ref is: `abcdefghijklmnop`

**Service Role Key:**
- In the same **Settings** → **API** page
- Find **service_role key** (it's marked as "secret")
- Click **Reveal** and copy the entire key (it's long, starts with `eyJ...`)
- ⚠️ **Keep this secret!** Never commit it to git or share it publicly.

### 2. Deploy the Edge Function First

**Before scheduling, make sure your Edge Function is deployed:**

```bash
# Using Supabase CLI
npx supabase functions deploy scrape-shopee

# Or deploy via Supabase Dashboard:
# Edge Functions → Create function → Name: scrape-shopee
# Paste code from supabase/functions/scrape-shopee/index.ts
```

### 3. Run the Setup SQL

Open `supabase/setup_cron_simple.sql` and:

1. **Replace `YOUR_PROJECT_REF`** with your actual project ref (e.g., `abcdefghijklmnop`)
2. **Replace `YOUR_SERVICE_ROLE_KEY`** with your actual service role key

Then run the entire script in your **Supabase SQL Editor**.

### 4. Verify It Works

**Check the schedule:**
```sql
SELECT jobname, schedule, command 
FROM cron.job 
WHERE jobname = 'scrape-shopee-daily';
```

**Test manually:**
```sql
SELECT net.http_post(
  url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY'
  ),
  body := '{}'::jsonb
);
```

## Important Notes

1. **Edge Functions are separate** - They run in Deno, not PostgreSQL. You can't embed their code in SQL.

2. **Use HTTP calls** - `pg_cron` calls Edge Functions via `pg_net.http_post()`.

3. **Service Role Key** - This key bypasses RLS, which is needed for the scraper to access all products.

4. **Security** - Never expose your service role key in client-side code or public repositories.

## Troubleshooting

### "schema cron does not exist"
- Enable `pg_cron` extension: **Database** → **Extensions** → Enable `pg_cron`

### "schema net does not exist"  
- Enable `pg_net` extension: **Database** → **Extensions** → Enable `pg_net`

### "Failed to create database function"
- You're trying to embed TypeScript in SQL. Use the HTTP approach instead.

### Edge Function returns 401/403
- Check that your service role key is correct
- Make sure the Edge Function is deployed
- Verify the URL is correct (includes `/functions/v1/`)

### Edge Function not found (404)
- Deploy the function first: `npx supabase functions deploy scrape-shopee`
- Check the function name matches exactly: `scrape-shopee`

## Alternative: Use External Cron

If `pg_cron` isn't available, you can use:
- **Vercel Cron** (if hosting on Vercel)
- **GitHub Actions** (schedule a workflow)
- **A simple server** with a cron job
- **Supabase Edge Functions** with a scheduled trigger (if available)

Example with curl:
```bash
# Add to your server's crontab
0 0 * * * curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json"
```

