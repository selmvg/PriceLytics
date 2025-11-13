# Common Bugs & Solutions

This guide covers all the common bugs we encountered during development and how to fix them.

## 📋 Table of Contents

1. [Database Errors](#database-errors)
2. [Authentication Errors](#authentication-errors)
3. [API Errors](#api-errors)
4. [Build Errors](#build-errors)
5. [Runtime Errors](#runtime-errors)

## 🗄️ Database Errors

### Error: "column does not exist"

**Error Message**:
```
column "shop_id" does not exist
column "scraped_at" does not exist
```

**Cause**: Database schema is missing required columns.

**Solution**:
1. Run `supabase/fix_database_schema.sql` in Supabase SQL Editor
2. Verify columns exist:
   ```sql
   SELECT column_name 
   FROM information_schema.columns 
   WHERE table_name = 'products' 
   AND column_name IN ('shop_id', 'item_id');
   ```

**Prevention**: Always run schema migrations before using new features.

---

### Error: "schema 'cron' does not exist"

**Error Message**:
```
ERROR: 3F000: schema "cron" does not exist
```

**Cause**: `pg_cron` extension not enabled.

**Solution**:
1. Go to Supabase Dashboard → Database → Extensions
2. Enable `pg_cron` extension
3. Enable `pg_net` extension
4. Or run:
   ```sql
   CREATE EXTENSION IF NOT EXISTS pg_cron;
   CREATE EXTENSION IF NOT EXISTS pg_net;
   ```

---

### Error: "violates row-level security policy"

**Error Message**:
```
new row violates row-level security policy for table "products"
```

**Cause**: RLS is enabled but user doesn't have permission.

**Solution (Development)**:
```sql
-- Disable RLS for development
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE price_history DISABLE ROW LEVEL SECURITY;
```

**Solution (Production)**:
- Ensure user is authenticated
- Check RLS policies are correct
- Run `enable_rls_production.sql` to set up proper policies

---

### Error: "violates foreign key constraint"

**Error Message**:
```
violates foreign key constraint "products_user_id_fkey"
```

**Cause**: User ID doesn't exist in `auth.users` table.

**Solution (Development)**:
```sql
-- Drop foreign key constraint
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_user_id_fkey;
```

**Solution (Production)**:
- Ensure user exists in `auth.users`
- Or create mock user: Run `create_mock_user.sql`

---

### Error: "invalid input syntax for type uuid"

**Error Message**:
```
invalid input syntax for type uuid: "dev-user-123"
```

**Cause**: Mock user ID is not a valid UUID format.

**Solution**:
Update `lib/auth-config.ts`:
```typescript
export const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001'
```

---

## 🔐 Authentication Errors

### Error: "Request rate limit reached"

**Error Message**:
```
Request rate limit reached
```

**Cause**: Too many authentication API calls.

**Solution**:
1. **Already Fixed**: Code uses `getUser()` instead of `getSession()` (cached)
2. **Check for existing session** before creating new one
3. **Wait a few minutes** and try again
4. **Use development mode**: Set `ENABLE_AUTH = false` during development

**Prevention**: 
- Don't call `getSession()` repeatedly
- Use `getUser()` which is cached
- Check for existing sessions before creating new ones

---

### Error: "Unauthorized"

**Error Message**:
```
Unauthorized
```

**Cause**: No user session exists.

**Solution**:
1. **Development**: Set `ENABLE_AUTH = false` in `lib/auth-config.ts`
2. **Production**: Log in at `/login` page
3. **Check**: Verify user exists in Supabase Auth

---

## 🌐 API Errors

### Error: "Shopee API error: 403"

**Error Message**:
```
Shopee API error: 403
Failed to fetch Shopee item: 403
```

**Cause**: Shopee is blocking automated requests (anti-bot protection).

**Solution**:
1. **Use manual edit**: Click edit button to manually enter product details
2. **Wait for scraper**: Daily scraper may work better (runs from Supabase infrastructure)
3. **Try later**: Shopee may allow requests at different times
4. **This is expected**: Shopee actively blocks scrapers

**Workaround**:
- Manual edit feature (already implemented)
- Daily scraper will try automatically
- Consider using official Shopee API if available

---

### Error: "Failed to parse URL"

**Error Message**:
```
Failed to parse URL from /api/shopee/item?shopid=...
```

**Cause**: Server-side fetch needs absolute URL.

**Solution**:
Set `NEXT_PUBLIC_BASE_URL` in `.env.local`:
```env
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

**Already Fixed**: Code uses `process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'`

---

### Error: "Unable to extract shopId/itemId from Shopee URL"

**Error Message**:
```
Unable to extract shopId/itemId from Shopee URL
```

**Cause**: URL format not recognized by parser.

**Solution**:
1. **Check URL format**: Should be one of:
   - `https://shopee.ph/product/1146036267/19987106314`
   - `https://shopee.ph/Samsung-Galaxy-A56-5G-i.57465664.26576930102`
2. **Parser supports multiple formats**: Code already handles various formats
3. **If still fails**: Check `lib/shopee.ts` parser logic

---

## 🔨 Build Errors

### Error: "Cannot find module 'https://deno.land/...'"

**Error Message**:
```
Cannot find module 'https://deno.land/std@0.208.0/http/server.ts'
```

**Cause**: Next.js is trying to compile Deno Edge Function code.

**Solution**:
Update `tsconfig.json`:
```json
{
  "exclude": ["node_modules", "supabase/functions"]
}
```

**Already Fixed**: This is already in the project.

---

### Error: "Parsing ecmascript source code failed"

**Error Message**:
```
Parsing ecmascript source code failed
Unterminated regexp literal
```

**Cause**: Syntax error in JSX (usually extra closing tag).

**Solution**:
1. Check for mismatched HTML/JSX tags
2. Look for extra `</div>` tags
3. Verify all tags are properly closed
4. Check the file mentioned in error message

**Common Issues**:
- Extra closing `</div>` tags
- Missing opening tags
- Incorrect JSX syntax

---

### Error: "Return statement is not allowed here"

**Error Message**:
```
Return statement is not allowed here
```

**Cause**: Component not properly structured.

**Solution**:
Ensure component is a function:
```tsx
export default function ComponentName() {
  return (
    // JSX here
  )
}
```

---

## ⚙️ Runtime Errors

### Error: "Could not find the 'product_name' column"

**Error Message**:
```
Could not find the 'product_name' column of 'products' in the schema cache
```

**Cause**: Supabase client schema cache is out of sync.

**Solution**:
1. **Add the column** (if missing):
   ```sql
   ALTER TABLE products ADD COLUMN IF NOT EXISTS product_name TEXT;
   ```
2. **Use type assertion** (already in code):
   ```typescript
   .insert({ ... } as any)
   ```
3. **Restart dev server**: Sometimes cache needs refresh

---

### Error: "div is broke"

**Error Message**:
```
div is broke
```

**Cause**: Mismatched or extra HTML tags.

**Solution**:
1. Check for extra closing `</div>` tags
2. Count opening and closing tags
3. Use a JSX validator/linter
4. Check the specific file mentioned

---

## 🔍 Debugging Tips

### Check Database

```sql
-- Verify tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'products';
```

### Check Logs

- **Browser Console**: F12 → Console tab
- **Server Logs**: Terminal where `npm run dev` is running
- **Supabase Logs**: Dashboard → Logs
- **Edge Function Logs**: Dashboard → Edge Functions → Logs

### Common Checks

1. **Environment Variables**: Are they set correctly?
2. **Database Schema**: Are all columns present?
3. **RLS**: Is it enabled/disabled as needed?
4. **Auth**: Is `ENABLE_AUTH` set correctly?
5. **Build**: Does `npm run build` succeed?

## 📚 Quick Reference

| Error | Quick Fix |
|-------|-----------|
| Column doesn't exist | Run `fix_database_schema.sql` |
| RLS violation | Disable RLS for dev, enable for prod |
| Foreign key error | Drop constraint for dev |
| Rate limit | Use `getUser()` not `getSession()` |
| 403 from Shopee | Use manual edit feature |
| Build fails | Check `tsconfig.json` excludes |
| UUID error | Use valid UUID format |

## 🆘 Still Stuck?

1. **Check this guide first** - Most issues are covered here
2. **Check Supabase logs** - Often has detailed error messages
3. **Check browser console** - Client-side errors appear here
4. **Check server logs** - Server-side errors appear in terminal
5. **Verify database** - Run verification queries
6. **Test in isolation** - Try the specific feature that's failing

---

**Back to**: [README.md](./README.md)

