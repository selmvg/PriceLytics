# UI Components Guide

This guide explains all the UI components, their purpose, and how they work together.

## 📋 Table of Contents

1. [Layout Components](#layout-components)
2. [Product Components](#product-components)
3. [Auth Components](#auth-components)
4. [Utility Components](#utility-components)
5. [Styling](#styling)

## 🎨 Layout Components

### DashboardLayout

**Location**: `components/DashboardLayout.tsx`

**Purpose**: Main layout wrapper for all protected pages.

**Features**:
- Fixed sidebar on left
- Scrollable main content area
- Includes Sidebar and Header components

**Usage**:
```tsx
<DashboardLayout>
  {children}
</DashboardLayout>
```

### Sidebar

**Location**: `components/Sidebar.tsx`

**Purpose**: Left navigation sidebar.

**Features**:
- Logo/branding
- Navigation links (Overview, Wishlist, Alerts, Settings)
- Sign out button (when auth enabled)
- Active route highlighting

**Navigation Items**:
- Overview (`/`)
- Trending (`/trending`) - Coming soon
- Wishlist (`/wishlist`)
- Alerts (`/alerts`)
- Settings (`/settings`)

### Header

**Location**: `components/Header.tsx`

**Purpose**: Top header bar.

**Features**:
- Search input (placeholder for now)
- Appearance toggle (light/dark mode)
- Notifications icon
- User profile icon

## 📦 Product Components

### AddProductForm

**Location**: `components/AddProductForm.tsx`

**Purpose**: Form to add new Shopee products.

**Features**:
- Product URL input
- Target price input (optional)
- Loading state
- Error/success messages
- Calls `addProductAction` server action

**Usage**:
```tsx
<AddProductForm userId={userId} />
```

### ProductList

**Location**: `components/ProductList.tsx`

**Purpose**: Displays list of tracked products.

**Features**:
- Product cards with image, name, URL
- Current price display
- Target price input
- Active/Paused status badge
- Action buttons:
  - **Edit** (pencil icon) - Manual edit mode
  - **Refresh** (refresh icon) - Fetch from Shopee API
  - **Pause/Play** - Toggle tracking
  - **Delete** (trash icon) - Remove product

**Edit Mode**:
- Click edit button to enter edit mode
- Manually enter product name, image URL, price
- Save or cancel changes

### ProductChartCard

**Location**: `components/ProductChartCard.tsx`

**Purpose**: Mini price chart for dashboard overview.

**Features**:
- Product image and name
- Latest price
- Mini line chart (last 7 days)
- Click to navigate to detail page
- Uses Recharts library

**Usage**:
```tsx
<ProductChartCard product={product} />
```

### StatCard

**Location**: `components/StatCard.tsx`

**Purpose**: Statistics display card.

**Features**:
- Title and value
- Subtitle/description
- Icon
- Used for dashboard metrics

**Usage**:
```tsx
<StatCard
  title="Total Price Drop"
  value="₱1,234.56"
  subtitle="Across all products"
  icon={<TrendingDown />}
/>
```

## 🔐 Auth Components

### LoginForm

**Location**: `components/auth/LoginForm.tsx`

**Purpose**: User login form.

**Features**:
- Email and password inputs
- Error message display
- Loading state
- Rate limit handling
- Redirects to home on success

### SignUpForm

**Location**: `components/auth/SignUpForm.tsx`

**Purpose**: User registration form.

**Features**:
- Email and password inputs
- Confirm password
- Error message display
- Loading state
- Rate limit handling

### SignOutButton

**Location**: `components/auth/SignOutButton.tsx`

**Purpose**: Sign out button.

**Features**:
- Calls Supabase `signOut()`
- Redirects to login page
- Only shown when auth enabled

## 🎨 Utility Components

### AppearanceToggle

**Location**: `components/AppearanceToggle.tsx`

**Purpose**: Light/dark mode toggle.

**Features**:
- iPhone-style selector
- Visual previews
- Persists preference in localStorage
- Updates `document.documentElement` class

## 🎨 Styling

### Color Scheme

**Light Mode**:
- Background: White (`#FFFFFF`)
- Text: Black (`#000000`)
- Accent: Green (`#10B981`)

**Dark Mode**:
- Background: Dark (`#1a1a1a`)
- Text: White (`#FFFFFF`)
- Accent: Green (`#10B981`)

### Tailwind Classes

**Common Patterns**:
```tsx
// Card
className="rounded-xl border border-gray-200 bg-white p-6"

// Button (primary)
className="rounded-lg bg-[#10B981] px-4 py-2 text-white"

// Button (secondary)
className="rounded-lg border border-gray-200 px-4 py-2 text-black"

// Input
className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-black"
```

### Responsive Design

- Mobile-first approach
- Breakpoints: `sm:`, `md:`, `lg:`, `xl:`
- Sidebar collapses on mobile (future enhancement)

## 📱 Pages

### Overview (`/`)

**Location**: `app/(protected)/page.tsx`

**Features**:
- Stat cards (Total Price Drop, Active Products, Avg. Drop)
- Grid of product chart cards
- Click product to view details

### Wishlist (`/wishlist`)

**Location**: `app/(protected)/wishlist/page.tsx`

**Features**:
- Add product form
- Product list with management options
- Edit, refresh, pause, delete buttons

### Product Detail (`/product/[id]`)

**Location**: `app/(protected)/product/[id]/page.tsx`

**Features**:
- Full product information
- Large price history chart
- Price statistics
- Back to overview link

### Alerts (`/alerts`)

**Location**: `app/(protected)/alerts/page.tsx`

**Features**:
- List of products where price ≤ target price
- Filtered view only
- Price comparison

### Settings (`/settings`)

**Location**: `app/(protected)/settings/page.tsx`

**Features**:
- Account management
- Change password
- Update email
- Uses Supabase Auth UI components

## 🔄 Component Interactions

### Adding a Product

```
User fills AddProductForm
    ↓
Submits form
    ↓
Calls addProductAction (server action)
    ↓
addShopeeProduct() fetches from Shopee API
    ↓
Saves to database
    ↓
ProductList refreshes
    ↓
New product appears in list
```

### Editing a Product

```
User clicks Edit button
    ↓
ProductList enters edit mode
    ↓
User fills in name/image/price
    ↓
Clicks Save
    ↓
Calls updateProductDetails (server action)
    ↓
Updates database
    ↓
ProductList refreshes
    ↓
Changes appear
```

### Refreshing Product

```
User clicks Refresh button
    ↓
Calls refreshProductDetails (server action)
    ↓
Fetches from Shopee API
    ↓
Updates product name/image/price
    ↓
ProductList refreshes
    ↓
Updated info appears
```

## 🎯 Best Practices

### State Management

- Use React `useState` for local state
- Use `router.refresh()` for server data updates
- Keep loading states per action

### Error Handling

- Show user-friendly error messages
- Log errors to console for debugging
- Provide fallback UI for errors

### Performance

- Use `Image` component from Next.js for images
- Lazy load charts
- Optimize database queries

## 📚 Related Files

- `app/globals.css` - Global styles
- `tailwind.config.js` - Tailwind configuration
- `components/**` - All component files

## 🚀 Next Steps

- [06-Deployment.md](./06-Deployment.md) - Deployment guide
- [07-Common-Bugs.md](./07-Common-Bugs.md) - Troubleshooting

---

**Next**: [06-Deployment.md](./06-Deployment.md)

