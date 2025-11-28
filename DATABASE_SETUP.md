# Database Integration Guide - Tomato Food Delivery

## Overview
This guide covers the complete setup of a Neon PostgreSQL database with Drizzle ORM for the Tomato Food Delivery application.

## Database Schema

### Tables Created

#### 1. **User** (Extended from Auth)
Enhanced with profile information:
```sql
- id (PRIMARY KEY)
- name
- email (UNIQUE)
- emailVerified
- image (profile picture)
- firstName (NEW)
- lastName (NEW)
- phoneNumber (NEW)
- address (NEW)
- createdAt
- updatedAt
```

#### 2. **Category**
Food categories like Pizza, Burger, etc:
```sql
- id (PRIMARY KEY)
- name
- icon (emoji or icon name)
- count (number of options)
- createdAt
- updatedAt
```

#### 3. **Restaurant**
Restaurants offering food:
```sql
- id (PRIMARY KEY)
- name
- image
- rating
- deliveryTime
- type (Italian, Fast Food, etc)
- latitude/longitude (for location services)
- distance
- createdAt
- updatedAt
```

#### 4. **Dish**
Individual food items:
```sql
- id (PRIMARY KEY)
- name
- price
- image
- rating
- deliveryTime
- discount
- calories
- distance
- categoryId (FOREIGN KEY)
- restaurantId (FOREIGN KEY)
- available (boolean)
- createdAt
- updatedAt
```

#### 5. **SpecialOffer**
Promotional offers:
```sql
- id (PRIMARY KEY)
- title
- subtitle
- code (coupon code)
- discount
- bg (background color)
- text (text color)
- icon (emoji)
- active (boolean)
- createdAt
- updatedAt
```

#### 6. **Wallet**
User wallet balance:
```sql
- id (PRIMARY KEY)
- userId (FOREIGN KEY, UNIQUE)
- balance
- createdAt
- updatedAt
```

#### 7. **Order**
User orders:
```sql
- id (PRIMARY KEY)
- orderId (e.g., "ORD-2345")
- userId (FOREIGN KEY)
- restaurantId (FOREIGN KEY, nullable)
- totalAmount
- serviceCharge
- tax
- status (pending, confirmed, preparing, out_for_delivery, delivered, cancelled)
- createdAt
- updatedAt
```

#### 8. **OrderItem**
Items in orders:
```sql
- id (PRIMARY KEY)
- orderId (FOREIGN KEY)
- dishId (FOREIGN KEY)
- quantity
- priceAtTime (price at time of order)
- createdAt
```

### Relationships
- User → Sessions (one-to-many)
- User → Accounts (one-to-many)
- User → Wallet (one-to-one)
- User → Orders (one-to-many)
- Category → Dishes (one-to-many)
- Restaurant → Dishes (one-to-many)
- Restaurant → Orders (one-to-many)
- Order → OrderItems (one-to-many)
- OrderItem → Dish (many-to-one)

## Setup Instructions

### 1. Environment Variables
Add to `.env` (or `.env.local` for development):
```env
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
```

### 2. Run Migrations
First, generate the migration files:
```bash
cd packages/db
npx drizzle-kit generate
```

Then push to database:
```bash
npx drizzle-kit push
```

Or migrate programmatically:
```bash
npm run db:migrate
```

### 3. Seed Sample Data
Run the seed script to populate the database with sample data:
```bash
npm run db:seed
```

This will create:
- 5 categories
- 4 restaurants
- 8 sample dishes
- 3 special offers

## TRPC API Endpoints

### User Profile
- `getUserProfile` - Get current user profile
- `updateUserProfile(firstName, lastName, image, phoneNumber, address)` - Update profile

### Categories
- `getCategories()` - Get all categories

### Restaurants
- `getRestaurants()` - Get all restaurants
- `getRestaurantById(id)` - Get specific restaurant

### Dishes
- `getDishes()` - Get all available dishes
- `getPopularDishes(limit)` - Get popular dishes
- `getDishesByCategory(categoryId)` - Get dishes by category
- `getDishesByRestaurant(restaurantId)` - Get dishes by restaurant
- `searchDishes(query)` - Search dishes by name

### Special Offers
- `getSpecialOffers()` - Get active special offers

### Wallet
- `getWalletBalance()` - Get user's wallet balance
- `topUpWallet(amount)` - Add money to wallet

### Orders
- `getUserOrders()` - Get all user's orders
- `getOrderById(id)` - Get specific order
- `getOrderDetails(orderId)` - Get order with items
- `createOrder(items, totalAmount, etc)` - Create new order
- `updateOrderStatus(orderId, status)` - Update order status

## Dashboard Features Connected to DB

### Profile Section (Settings)
- ✅ Display first name, last name
- ✅ Display profile picture
- ✅ Edit first name, last name
- ✅ Change profile picture

### Main Dashboard
- ✅ Categories (from DB)
- ✅ Popular Dishes (from DB)
- ✅ Restaurants Nearby (from DB)
- ✅ Special Offers (from DB)
- ✅ User greeting with first name

### Food Order Section
- ✅ Browse all dishes from DB
- ✅ Filter by category
- ✅ Search functionality

### Order History Section
- ✅ Display all user's past orders
- ✅ Show order status
- ✅ Order dates and totals

### Right Sidebar
- ✅ Display wallet balance
- ✅ Top-up wallet functionality

## Data Flow

```
User Action
    ↓
React Component
    ↓
TRPC Query/Mutation
    ↓
API Route Handler
    ↓
Drizzle ORM
    ↓
Neon PostgreSQL
    ↓
Response back to Component
    ↓
UI Update
```

## File Structure

```
packages/
├── db/
│   ├── src/
│   │   ├── schema/
│   │   │   ├── auth.ts (user, session, account, verification)
│   │   │   └── restaurant.ts (category, restaurant, dish, etc)
│   │   ├── index.ts (db instance export)
│   │   └── seed.ts (sample data)
│   ├── drizzle.config.ts
│   └── migrations/ (auto-generated)
│
├── api/
│   └── src/
│       └── routers/
│           └── index.ts (all TRPC routes)
│
└── auth/
    └── src/ (authentication setup)

apps/web/
└── src/
    └── app/
        └── dashboard/
            └── dashboard.tsx (UI component using TRPC)
```

## Loading States & Error Handling

The dashboard component includes:
- **Loading skeletons** for initial data load
- **Error components** for failed queries
- **Refetch capabilities** for mutations
- **Optimistic updates** for better UX

## Next Steps

1. ✅ Run migrations: `npx drizzle-kit push`
2. ✅ Seed database: `npm run db:seed`
3. ✅ Start development server: `npm run dev`
4. ✅ Test dashboard at `/dashboard`

## Common Issues & Solutions

### Issue: "DATABASE_URL not found"
**Solution:** Ensure `.env` file exists in the root and contains valid DATABASE_URL

### Issue: "Relations not working"
**Solution:** Check that Drizzle relations are properly imported and relations() functions are called

### Issue: "Queries returning empty"
**Solution:** Run seed script to populate database, or manually insert data via Neon dashboard

### Issue: "Profile picture not updating"
**Solution:** Ensure image field is a valid image URL. You may need to add file upload functionality with cloud storage (S3, Cloudinary, etc)

## Performance Tips

1. **Index Queries**: Use pagination for large result sets
2. **Cache Popular Data**: Consider caching categories and offers
3. **Lazy Load**: Load detailed data only when needed
4. **Database Indexes**: Already added on frequently queried fields

## Future Enhancements

- [ ] Full-text search for dishes using PostgreSQL features
- [ ] Image upload to cloud storage (AWS S3, Cloudinary)
- [ ] Real-time order tracking with WebSockets
- [ ] User reviews and ratings
- [ ] Favorite dishes/restaurants
- [ ] Payment integration
- [ ] Analytics and reporting
