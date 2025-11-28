#!/bin/bash

# Tomato Food Delivery - Database Setup Script

echo "🚀 Setting up Tomato Food Delivery Database..."
echo ""

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ ERROR: DATABASE_URL environment variable not set!"
    echo "Please add it to your .env file:"
    echo "DATABASE_URL=postgresql://user:password@host/database?sslmode=require"
    exit 1
fi

echo "✅ DATABASE_URL found"
echo ""

# Navigate to db package
cd packages/db

# Generate migrations
echo "📝 Generating migrations..."
npx drizzle-kit generate
echo "✅ Migrations generated"
echo ""

# Push to database
echo "🔄 Pushing schema to database..."
npx drizzle-kit push
echo "✅ Schema pushed successfully"
echo ""

# Run seed script
echo "🌱 Seeding database with sample data..."
npx ts-node src/seed.ts
echo "✅ Database seeded successfully"
echo ""

cd ../..

echo "🎉 Database setup completed!"
echo ""
echo "Next steps:"
echo "1. Run 'npm run dev' to start the development server"
echo "2. Navigate to http://localhost:3000/dashboard"
echo "3. Login and see your dynamically loaded data!"
echo ""
