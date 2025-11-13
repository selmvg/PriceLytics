# Database Setup Guide

This guide covers everything about setting up and managing the Supabase database for PriceLytics.

## 📋 Table of Contents

1. [Initial Setup](#initial-setup)
2. [Database Schema](#database-schema)
3. [SQL Scripts Explained](#sql-scripts-explained)
4. [Running Migrations](#running-migrations)
5. [Verifying Setup](#verifying-setup)

## 🚀 Initial Setup

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note your project URL and API keys (Settings → API)

### Step 2: Create Base Tables

Run this SQL in your Supabase SQL Editor:

```sql
-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  product_url TEXT NOT NULL,
  product_name TEXT,
  image_url TEXT,
  selector_path TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  target_price NUMERIC,
  shop_id BIGINT,
  item_id BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Price history table
CREATE TABLE IF NOT EXISTS price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  price NUMERIC NOT NULL,
  currency TEXT DEFAULT 'PHP',
  scraped_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_price_history_product_id ON price_history(product_id);
CREATE INDEX IF NOT EXISTS idx_price_history_scraped_at ON price_history(scraped_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_products_shop_item ON products(shop_id, item_id) 
  WHERE shop_id IS NOT NULL AND item_id IS NOT NULL;
```

## 📊 Database Schema

### Products Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `user_id` | UUID | Foreign key to auth.users |
| `product_url` | TEXT | Shopee product URL |
| `product_name` | TEXT | Product name (nullable) |
| `image_url` | TEXT | Product image URL (nullable) |
| `selector_path` | TEXT | CSS selector for scraping (empty for Shopee) |
| `is_active` | BOOLEAN | Whether to track this product |
| `target_price` | NUMERIC | Alert when price drops to this |
| `shop_id` | BIGINT | Shopee shop ID |
| `item_id` | BIGINT | Shopee item ID |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

### Price History Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `product_id` | UUID | Foreign key to products |
| `price` | NUMERIC | Product price |
| `currency` | TEXT | Currency code (default: PHP) |
| `scraped_at` | TIMESTAMPTZ | When price was scraped |

## 🔧 SQL Scripts Explained

### 1. `fix_database_schema.sql`

**Purpose**: Adds Shopee-specific columns and fixes schema issues.

**What it does**:
- Adds `shop_id` and `item_id` to products table
- Adds `currency` to price_history table
- Ensures `scraped_at` column exists
- Creates unique constraint on (shop_id, item_id, user_id)

**When to run**: After initial table creation, or if you see "column does not exist" errors.

### 2. `disable_rls_dev.sql`

**Purpose**: Disables Row-Level Security for development.

**What it does**:
- Disables RLS on `products` table
- Disables RLS on `price_history` table

**When to run**: When developing without authentication enabled.

**⚠️ Warning**: Only use in development! Re-enable RLS in production.

### 3. `enable_rls_production.sql`

**Purpose**: Enables RLS with proper policies for production.

**What it does**:
- Enables RLS on both tables
- Creates policies so users can only access their own data

**When to run**: Before deploying to production.

### 4. `disable_fk_constraint_dev.sql`

**Purpose**: Removes foreign key constraint for development.

**What it does**:
- Drops the `products_user_id_fkey` constraint

**When to run**: When using mock user IDs during development.

### 5. `create_mock_user.sql`

**Purpose**: Creates a mock user in auth.users for development.

**What it does**:
- Inserts a user with ID `00000000-0000-0000-0000-000000000001`
- Creates corresponding identity record

**When to run**: If you need a real user in auth.users for testing.

### 6. `setup_cron.sql`

**Purpose**: Sets up pg_cron to schedule the scraper.

**What it does**:
- Enables `pg_cron` and `pg_net` extensions
- Schedules the scraper to run daily at midnight UTC

**When to run**: After deploying the Edge Function.

## 📝 Running Migrations

### Method 1: Supabase SQL Editor (Recommended)

1. Open Supabase Dashboard
2. Go to SQL Editor
3. Click "New query"
4. Paste the SQL script
5. Click "Run" (or Ctrl+Enter)

### Method 2: Supabase CLI

```bash
# Link your project
npx supabase link --project-ref YOUR_PROJECT_REF

# Run migrations
npx supabase db push
```

## ✅ Verifying Setup

### Check Tables Exist

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('products', 'price_history');
```

### Check Columns

```sql
-- Check products columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'products' 
ORDER BY ordinal_position;

-- Check price_history columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'price_history' 
ORDER BY ordinal_position;
```

### Check Extensions

```sql
SELECT extname, extversion 
FROM pg_extension 
WHERE extname IN ('pg_cron', 'pg_net');
```

### Check RLS Status

```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('products', 'price_history');
```

## 🔍 Common Schema Issues

### Missing Columns

**Error**: `column "shop_id" does not exist`

**Solution**: Run `fix_database_schema.sql`

### Missing Timestamp Column

**Error**: `column "scraped_at" does not exist`

**Solution**: Run `fix_database_schema.sql` (it checks and creates if missing)

### Foreign Key Constraint

**Error**: `violates foreign key constraint "products_user_id_fkey"`

**Solution**: 
- For development: Run `disable_fk_constraint_dev.sql`
- For production: Ensure user exists in `auth.users`

## 📚 Additional Resources

- [Supabase Database Docs](https://supabase.com/docs/guides/database)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [pg_cron Documentation](https://github.com/citusdata/pg_cron)

---

**Next**: [02-Project-Structure.md](./02-Project-Structure.md)

