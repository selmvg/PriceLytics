# Deployment Guide

This guide covers deploying PriceLytics to production.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Deploy Next.js App](#deploy-nextjs-app)
5. [Deploy Edge Function](#deploy-edge-function)
6. [Final Checks](#final-checks)

## ✅ Prerequisites

Before deploying, ensure you have:
- ✅ Supabase project created
- ✅ Database schema set up
- ✅ All SQL migrations run
- ✅ Edge Function code ready
- ✅ Environment variables ready

## 🔐 Environment Setup

### Production Environment Variables

Create `.env.production` or set in your hosting platform:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_BASE_URL=https://your-domain.com
```

### Get Your Keys

1. Go to Supabase Dashboard
2. Settings → API
3. Copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Service role key (keep secret!) → For Edge Function only

## 🗄️ Database Setup

### Step 1: Run All Migrations

Run these SQL scripts in order:

1. **Base Schema** (if not already done):
   ```sql
   -- Create products and price_history tables
   -- See 01-Database-Setup.md
   ```

2. **Fix Schema**:
   ```sql
   -- Run fix_database_schema.sql
   ```

3. **Enable RLS**:
   ```sql
   -- Run enable_rls_production.sql
   ```

4. **Restore Foreign Key**:
   ```sql
   -- Run restore_fk_constraint_production.sql
   ```

### Step 2: Enable Extensions

```sql
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
```

### Step 3: Schedule Scraper

```sql
-- Run setup_cron.sql (with your project ref and service role key)
```

## 🚀 Deploy Next.js App

### Option 1: Vercel (Recommended)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Import to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Add environment variables
   - Deploy!

3. **Environment Variables in Vercel**:
   - Go to Project Settings → Environment Variables
   - Add all `NEXT_PUBLIC_*` variables
   - Redeploy after adding

### Option 2: Other Platforms

**Netlify**:
```bash
npm run build
# Deploy .next folder
```

**Railway/Render**:
- Connect GitHub repository
- Set environment variables
- Build command: `npm run build`
- Start command: `npm start`

### Build Commands

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Start production server
npm start
```

## ⚡ Deploy Edge Function

### Using Supabase CLI

```bash
# Login
npx supabase login

# Link project
npx supabase link --project-ref YOUR_PROJECT_REF

# Deploy function
npx supabase functions deploy scrape-shopee
```

### Using Dashboard

1. Go to Supabase Dashboard
2. Edge Functions → Create function
3. Name: `scrape-shopee`
4. Paste code from `supabase/functions/scrape-shopee/index.ts`
5. Deploy

### Verify Deployment

```bash
# Test the function
curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## ✅ Final Checks

### 1. Enable Authentication

Update `lib/auth-config.ts`:
```typescript
export const ENABLE_AUTH = true  // Enable for production
```

### 2. Verify RLS is Enabled

```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('products', 'price_history');
```

Should show `rowsecurity = true` for both tables.

### 3. Test Authentication

- Visit your deployed site
- Try to access protected pages (should redirect to login)
- Create an account
- Log in
- Verify you can add products

### 4. Test Scraper

```sql
-- Manually trigger scraper
SELECT
  net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/scrape-shopee',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY'
    ),
    body := '{}'::jsonb
  );
```

### 5. Verify Cron Job

```sql
SELECT * FROM cron.job WHERE jobname = 'scrape-shopee-daily';
```

Should show the scheduled job.

### 6. Check Logs

- **Next.js**: Check hosting platform logs
- **Edge Function**: Supabase Dashboard → Edge Functions → Logs
- **Database**: Supabase Dashboard → Logs

## 🔒 Security Checklist

- [ ] RLS enabled on all tables
- [ ] Foreign key constraints enabled
- [ ] Authentication enabled (`ENABLE_AUTH = true`)
- [ ] Service role key kept secret (never in client code)
- [ ] Environment variables set correctly
- [ ] HTTPS enabled (automatic on Vercel/Netlify)
- [ ] CORS configured (if needed)

## 📊 Monitoring

### Set Up Alerts

1. **Supabase**: Set up database alerts
2. **Vercel**: Set up deployment notifications
3. **Edge Function**: Monitor logs for errors

### Check Health

```sql
-- Check recent scraper runs
SELECT 
  jobname,
  last_run_started_at,
  last_run_status
FROM cron.job
WHERE jobname = 'scrape-shopee-daily';

-- Check recent price updates
SELECT COUNT(*) 
FROM price_history 
WHERE scraped_at > NOW() - INTERVAL '24 hours';
```

## 🐛 Troubleshooting

### Build Fails

**Check**:
- All environment variables set
- TypeScript errors fixed
- Dependencies installed

### Function Not Running

**Check**:
- Cron job scheduled correctly
- Service role key correct
- Function deployed successfully

### 403 Errors

**Normal**: Shopee may block requests. The scraper will retry daily.

### Authentication Issues

**Check**:
- `ENABLE_AUTH = true` in production
- RLS policies correct
- User exists in `auth.users`

## 📚 Related Documentation

- [01-Database-Setup.md](./01-Database-Setup.md)
- [03-Authentication.md](./03-Authentication.md)
- [04-Edge-Functions.md](./04-Edge-Functions.md)
- [07-Common-Bugs.md](./07-Common-Bugs.md)

## 🎉 Post-Deployment

After deployment:
1. Test all features
2. Monitor logs for errors
3. Check scraper runs daily
4. Gather user feedback
5. Iterate and improve!

---

**Next**: [07-Common-Bugs.md](./07-Common-Bugs.md)

