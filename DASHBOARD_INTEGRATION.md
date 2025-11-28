# Dashboard Integration Guide

## Overview
The dashboard has been completely redesigned with a comprehensive food delivery interface. It includes authentication checks, dynamic data rendering, and a fully responsive multi-view layout.

## Files Modified

### 1. `/apps/web/src/app/dashboard/dashboard.tsx`
The main dashboard component with the following features:

#### Key Features:
- **Multiple Views**: Dashboard, Food Order, Order History, Settings, and placeholder pages
- **Dynamic User Data**: Displays authenticated user's name and email
- **Responsive Layout**: 
  - Left sidebar (hidden on tablets/mobile)
  - Main content area
  - Right sidebar with order summary (only on 2xl screens)

#### Components:
- **DishCard**: Displays individual food items with animations
- **DashboardView**: Main dashboard with banner, categories, special offers, popular dishes
- **FoodOrderView**: Browse all food items with filtering and category tabs
- **OrderHistoryView**: Table showing past orders with status
- **SettingsView**: User profile and preferences management
- **PlaceholderView**: Under construction pages

#### State Management:
- `activeTab`: Currently selected view
- `searchQuery`: Search functionality
- `cartItems`: Shopping cart items (stored in local state, can be connected to global state)

#### Dynamic Elements:
- User greeting with actual name from session: `Hello, {session?.user?.name || "User"}`
- User profile info displayed in header dropdown
- TRPC query integration for private data: `useQuery(trpc.privateData.queryOptions())`

### 2. `/apps/web/src/app/dashboard/page.tsx`
Server-side page component with authentication:

#### Authentication Checks:
1. **Session Validation**: Checks if user has active session via `auth.api.getSession()`
2. **Cookie Verification**: Validates authentication cookies (`auth` or `better-auth.session_token`)
3. **Redirect Logic**: Redirects unauthenticated users to `/login`
4. **Header/Cookie Access**: Uses Next.js `headers()` and `cookies()` server utilities

## Dynamic Data Integration

### Currently Using Mock Data:
- Categories (Popular, Fast Delivery, Dine in, High Class, Nearest)
- Popular Dishes (8 sample dishes with images, ratings, prices)
- Restaurants Nearby (4 restaurants)
- Special Offers (3 promotional offers)
- Order History (4 sample orders)

### To Connect Real Data:

#### 1. Add TRPC Routers for Data Fetching
```typescript
// packages/api/src/routers/index.ts
export const appRouter = router({
  // ... existing routes
  getDishes: protectedProcedure.query(async ({ ctx }) => {
    // Fetch from database
    return await db.query.dishes.findMany();
  }),
  
  getCategories: protectedProcedure.query(async () => {
    return await db.query.categories.findMany();
  }),
  
  getRestaurants: protectedProcedure.query(async () => {
    return await db.query.restaurants.findMany();
  }),
  
  getUserOrders: protectedProcedure.query(async ({ ctx }) => {
    return await db.query.orders.findMany({
      where: { userId: ctx.session.user.id }
    });
  }),
  
  getUserBalance: protectedProcedure.query(async ({ ctx }) => {
    return await db.query.wallets.findFirst({
      where: { userId: ctx.session.user.id }
    });
  }),
});
```

#### 2. Update Dashboard Component to Use Real Data
```typescript
// Replace mock data usage with TRPC queries
const dishes = useQuery(trpc.getDishes.queryOptions());
const categories = useQuery(trpc.getCategories.queryOptions());
const restaurants = useQuery(trpc.getRestaurants.queryOptions());
const userOrders = useQuery(trpc.getUserOrders.queryOptions());
const balance = useQuery(trpc.getUserBalance.queryOptions());

// Use data with loading/error states
if (dishes.isLoading) return <LoadingSpinner />;
if (dishes.error) return <ErrorComponent error={dishes.error} />;
```

### Current Mock Data Constants:
- `defaultDishes`: 8 sample food items
- `defaultCategories`: 5 category filters
- `defaultNearbyRestaurants`: 4 nearby restaurants
- `specialOffers`: 3 promotional banners
- `defaultCurrentOrder`: 3 items in shopping cart

## Authentication Flow

### Authentication Cookie Check:
The dashboard verifies two types of cookies:
1. **auth**: Generic auth cookie
2. **better-auth.session_token**: Better-auth specific session token

If neither exists, user is redirected to login.

### Session Data Structure:
```typescript
session = {
  user: {
    id: string;
    name: string;
    email: string;
    // ... other user fields
  }
}
```

## UI/UX Features

### Animations:
- `animate-fade-in`: Smooth fade in for page content
- `hover:scale-105`: Zoom effect on images
- `transition-all duration-300`: Smooth transitions
- Rotating add button with check icon animation

### Responsive Design:
- **Mobile**: Single column, hidden sidebars
- **Tablet (md)**: Two columns
- **Desktop (lg)**: Three columns with left sidebar visible
- **Large Desktop (2xl)**: All three columns visible including right sidebar

### Color Scheme:
- Primary: Red (#ef4444)
- Secondary: Orange
- Accents: Yellow for ratings
- Neutrals: Gray palette

## Key Sections

### Dashboard View:
- **Banner**: Promotional hero section with pizza image
- **Categories**: Grid of 5 food categories
- **Special Offers**: 3 promotional cards
- **Popular Dishes**: 4 featured dishes
- **Restaurants Nearby**: 4 nearby restaurants

### Food Order View:
- Filter and sort options
- Category tabs (All, Pizza, Burger, Pasta, etc.)
- Full grid of all dishes (8 items)
- Add to cart functionality

### Order History View:
- Sortable table with order details
- Status badges (Delivered/Cancelled)
- View Details action

### Settings View:
- User profile information
- Change picture option
- Email and name fields
- Notification preferences
- Payment method management

### Right Sidebar:
- **My Balance**: Wallet balance with Top Up/Transfer buttons
- **My Order**: Cart items with quantity controls
- **Checkout Summary**: Service charge, tax, total
- **Checkout Button**: Gradient button to complete purchase

## Integration Checklist

- [x] Component created with all views
- [x] Authentication check added to page.tsx
- [x] Cookie verification implemented
- [x] Session data integrated into UI
- [x] TRPC private data query example included
- [x] Responsive design implemented
- [x] All Tailwind warnings fixed
- [ ] Connect to real database
- [ ] Implement real dish/order data TRPC routes
- [ ] Add cart state management (Redux/Zustand)
- [ ] Implement checkout flow
- [ ] Add payment integration
- [ ] Set up notifications

## Usage

The dashboard is now accessible at `/dashboard` and requires authentication. The component dynamically displays:
- Authenticated user's name and email
- Mock data that can be easily replaced with API calls
- All interactive features ready for backend integration
