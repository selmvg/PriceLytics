# Project Structure Guide

This guide explains the Next.js project structure, file organization, and how everything connects.

## 📁 Directory Structure

```
pricelytics-dashboard/
├── app/                          # Next.js App Router
│   ├── (protected)/              # Protected routes (require auth)
│   │   ├── page.tsx              # Overview/Dashboard
│   │   ├── wishlist/             # Product management
│   │   │   ├── page.tsx          # Wishlist page
│   │   │   ├── actions.ts        # Server actions
│   │   │   └── refresh-product-action.ts
│   │   ├── alerts/               # Price alerts
│   │   ├── product/[id]/         # Product detail page
│   │   └── settings/             # User settings
│   ├── (public)/                 # Public routes
│   │   ├── login/                # Login page
│   │   └── signup/               # Signup page
│   ├── api/                      # API routes
│   │   └── shopee/
│   │       └── item/route.ts     # Shopee API proxy
│   ├── auth/
│   │   └── callback/route.ts     # OAuth callback handler
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── AddProductForm.tsx        # Add product form
│   ├── ProductList.tsx           # Product list display
│   ├── ProductChartCard.tsx      # Mini price chart
│   ├── StatCard.tsx              # Statistics card
│   ├── Sidebar.tsx               # Navigation sidebar
│   ├── Header.tsx                # Top header
│   ├── DashboardLayout.tsx       # Main layout wrapper
│   └── auth/                     # Auth components
├── lib/                          # Utility libraries
│   ├── auth-config.ts            # Auth configuration
│   ├── database.types.ts         # TypeScript types for DB
│   ├── prices.ts                 # Price/product utilities
│   └── shopee.ts                 # Shopee URL parsing
├── supabase/                     # Supabase configuration
│   ├── functions/
│   │   └── scrape-shopee/        # Edge Function (scraper)
│   │       └── index.ts
│   ├── migrations/               # Database migrations
│   └── config.toml               # Supabase CLI config
└── HowTo/                        # Documentation (this folder)
```

## 🎯 Key Files Explained

### App Router (`app/`)

#### Protected Routes (`app/(protected)/`)

**`page.tsx`** - Overview/Dashboard
- Displays all tracked products
- Shows statistics (total drops, active products)
- Mini price charts for each product

**`wishlist/page.tsx`** - Product Management
- Add new products form
- List of all products
- Edit/delete/pause products

**`wishlist/actions.ts`** - Server Actions
- `addProductAction()` - Adds a new Shopee product
- Handles authentication
- Calls `lib/prices.ts` to fetch product details

**`product/[id]/page.tsx`** - Product Detail
- Full price history chart
- Product information
- Price statistics

#### API Routes (`app/api/`)

**`shopee/item/route.ts`** - Shopee API Proxy
- Proxies requests to Shopee API
- Adds realistic browser headers
- Handles errors gracefully

### Components (`components/`)

**`AddProductForm.tsx`**
- Form to add new products
- URL input and target price
- Error/success messages

**`ProductList.tsx`**
- Displays list of products
- Edit, refresh, pause, delete buttons
- Shows current price and target price

**`ProductChartCard.tsx`**
- Mini price chart for dashboard
- Uses Recharts library
- Shows price trend

**`DashboardLayout.tsx`**
- Wraps all protected pages
- Includes Sidebar and Header
- Handles layout structure

### Libraries (`lib/`)

**`auth-config.ts`**
```typescript
export const ENABLE_AUTH = false  // Toggle auth on/off
export const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001'
```

**`prices.ts`**
- `addShopeeProduct()` - Main function to add products
- Parses Shopee URL
- Fetches product details from API
- Saves to database

**`shopee.ts`**
- `parseShopeeUrl()` - Extracts shop_id and item_id from URL
- Handles multiple URL formats

**`database.types.ts`**
- TypeScript types generated from Supabase
- Ensures type safety

## 🔄 Data Flow

### Adding a Product

```
User Input (URL)
    ↓
AddProductForm.tsx
    ↓
addProductAction() (server action)
    ↓
addShopeeProduct() (lib/prices.ts)
    ↓
parseShopeeUrl() (lib/shopee.ts)
    ↓
Fetch from Shopee API (app/api/shopee/item)
    ↓
Save to Database (Supabase)
    ↓
Refresh UI
```

### Daily Scraping

```
pg_cron (scheduled daily)
    ↓
scrape-shopee Edge Function
    ↓
Fetch all active products
    ↓
For each product:
    - Call Shopee API
    - Extract price
    - Save to price_history
```

## 🎨 Styling

### Tailwind CSS

The project uses Tailwind CSS with custom configuration:
- White background, black text
- Green accents (`#10B981`)
- Dark mode support

### Color Scheme

```css
--background: white
--foreground: black
--primary: #10B981 (green)
--accent: #10B981
```

## 🔐 Authentication Flow

### With Auth Enabled

```
User visits protected page
    ↓
Check session (getUser())
    ↓
If no session → redirect to /login
    ↓
User logs in
    ↓
OAuth callback
    ↓
Session created
    ↓
Access granted
```

### With Auth Disabled (Dev)

```
User visits protected page
    ↓
Check ENABLE_AUTH flag
    ↓
If false → use MOCK_USER_ID
    ↓
Access granted (no login required)
```

## 📦 Dependencies

### Core
- `next` - React framework
- `react` - UI library
- `typescript` - Type safety

### Supabase
- `@supabase/auth-helpers-nextjs` - Auth integration
- `@supabase/supabase-js` - Supabase client

### UI
- `tailwindcss` - Styling
- `lucide-react` - Icons
- `recharts` - Charts

## 🛠️ Development Workflow

### 1. Start Development Server

```bash
npm run dev
```

### 2. Make Changes

- Edit components in `components/`
- Edit pages in `app/`
- Edit utilities in `lib/`

### 3. Test Locally

- Visit `http://localhost:3000`
- Test adding products
- Check database in Supabase Dashboard

### 4. Build for Production

```bash
npm run build
npm start
```

## 🔍 TypeScript Configuration

### `tsconfig.json`

Key settings:
- Excludes `supabase/functions` (Deno code)
- Path aliases: `@/*` → root directory
- Strict mode enabled

## 📝 Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## 🚀 Next Steps

- [03-Authentication.md](./03-Authentication.md) - Auth setup
- [04-Edge-Functions.md](./04-Edge-Functions.md) - Scraper setup
- [05-UI-Components.md](./05-UI-Components.md) - UI details

---

**Next**: [03-Authentication.md](./03-Authentication.md)

