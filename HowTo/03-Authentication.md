# Authentication Setup Guide

This guide covers authentication configuration, enabling/disabling auth, and handling user sessions.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Configuration](#configuration)
3. [Enabling/Disabling Auth](#enablingdisabling-auth)
4. [Auth Flow](#auth-flow)
5. [Troubleshooting](#troubleshooting)

## 🎯 Overview

PriceLytics uses Supabase Auth for user authentication. During development, you can disable authentication to work faster without constant login.

## ⚙️ Configuration

### Auth Config File

**Location**: `lib/auth-config.ts`

```typescript
export const ENABLE_AUTH = false  // Set to true to enable auth
export const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001'
```

### How It Works

- **`ENABLE_AUTH = false`**: Bypasses authentication, uses mock user ID
- **`ENABLE_AUTH = true`**: Requires real user login

## 🔄 Enabling/Disabling Auth

### Disable Auth (Development)

1. Open `lib/auth-config.ts`
2. Set `ENABLE_AUTH = false`
3. All pages accessible without login
4. Uses `MOCK_USER_ID` for database operations

### Enable Auth (Production)

1. Open `lib/auth-config.ts`
2. Set `ENABLE_AUTH = true`
3. Users must log in to access pages
4. Real user IDs from Supabase Auth

### Additional Steps for Production

1. **Enable RLS**:
   ```sql
   -- Run enable_rls_production.sql
   ```

2. **Restore Foreign Key**:
   ```sql
   -- Run restore_fk_constraint_production.sql
   ```

3. **Update Environment Variables**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_production_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_key
   ```

## 🔐 Auth Flow

### With Auth Enabled

```
1. User visits protected page
   ↓
2. Check session (getUser())
   ↓
3. No session? → Redirect to /login
   ↓
4. User logs in
   ↓
5. OAuth callback → Create session
   ↓
6. Redirect to original page
   ↓
7. Access granted
```

### With Auth Disabled

```
1. User visits protected page
   ↓
2. Check ENABLE_AUTH flag
   ↓
3. If false → Use MOCK_USER_ID
   ↓
4. Access granted (no login)
```

## 📝 Implementation Details

### Protected Pages

All pages in `app/(protected)/` check authentication:

```typescript
if (ENABLE_AUTH) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  userId = user.id
} else {
  userId = MOCK_USER_ID
}
```

### Server Actions

Server actions also check auth:

```typescript
// app/(protected)/wishlist/actions.ts
if (ENABLE_AUTH) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")
  userId = user.id
} else {
  userId = MOCK_USER_ID
}
```

### Middleware

**Location**: `app/proxy/index.ts`

```typescript
if (!ENABLE_AUTH) {
  return NextResponse.next()  // Skip auth check
}
// ... normal auth middleware
```

## 🐛 Troubleshooting

### "Unauthorized" Error

**Cause**: Auth is enabled but no session exists.

**Solution**:
- Log in at `/login`
- Or set `ENABLE_AUTH = false` for development

### Rate Limit Errors

**Cause**: Too many auth API calls.

**Solution**:
- Use `getUser()` instead of `getSession()` (already implemented)
- Check for existing session before creating new one
- See [07-Common-Bugs.md](./07-Common-Bugs.md) for details

### Mock User ID Issues

**Error**: `invalid input syntax for type uuid: "dev-user-123"`

**Cause**: Mock user ID must be a valid UUID.

**Solution**: Use `00000000-0000-0000-0000-000000000001` (already set)

### Foreign Key Constraint

**Error**: `violates foreign key constraint "products_user_id_fkey"`

**Cause**: Mock user doesn't exist in `auth.users`.

**Solution**:
- Run `disable_fk_constraint_dev.sql` (development)
- Or run `create_mock_user.sql` (if you need real user)

## 🔒 Security Notes

### Development Mode

- RLS disabled
- Foreign key constraints disabled
- Mock user ID used
- **Not secure** - only for development!

### Production Mode

- RLS enabled with proper policies
- Foreign key constraints enabled
- Real user authentication required
- **Secure** - ready for production

## 📚 Related Files

- `lib/auth-config.ts` - Configuration
- `app/(protected)/**` - Protected pages
- `app/(public)/login/page.tsx` - Login page
- `app/(public)/signup/page.tsx` - Signup page
- `components/auth/LoginForm.tsx` - Login form
- `components/auth/SignUpForm.tsx` - Signup form

## 🚀 Next Steps

- [04-Edge-Functions.md](./04-Edge-Functions.md) - Scraper setup
- [07-Common-Bugs.md](./07-Common-Bugs.md) - Troubleshooting

---

**Next**: [04-Edge-Functions.md](./04-Edge-Functions.md)

