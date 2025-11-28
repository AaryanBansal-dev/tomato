import { db, category, restaurant, dish, specialOffer } from "@tomato/db";

async function seed() {
	console.log("🌱 Seeding database...");

	try {
		// Seed Categories
		const categories = await db
			.insert(category)
			.values([
				{
					id: "cat_1",
					name: "Popular",
					icon: "❤️",
					count: "280+ options",
				},
				{
					id: "cat_2",
					name: "Fast Delivery",
					icon: "🚚",
					count: "1220+ options",
				},
				{
					id: "cat_3",
					name: "Dine in",
					icon: "🍽️",
					count: "150+ options",
				},
				{
					id: "cat_4",
					name: "High Class",
					icon: "💎",
					count: "50+ options",
				},
				{
					id: "cat_5",
					name: "Nearest",
					icon: "📍",
					count: "100+ options",
				},
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${categories.length} categories`);

		// Seed Restaurants
		const restaurants = await db
			.insert(restaurant)
			.values([
				{
					id: "rest_1",
					name: "Italian Hub",
					image:
						"https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=100&q=80",
					rating: "4.8",
					deliveryTime: "20-30 min",
					type: "Italian",
					latitude: "40.7128",
					longitude: "-74.0060",
					distance: "2.5",
				},
				{
					id: "rest_2",
					name: "Burger King",
					image:
						"https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=100&q=80",
					rating: "4.5",
					deliveryTime: "15-25 min",
					type: "Fast Food",
					latitude: "40.7130",
					longitude: "-74.0070",
					distance: "1.8",
				},
				{
					id: "rest_3",
					name: "Sushi World",
					image:
						"https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=100&q=80",
					rating: "4.9",
					deliveryTime: "30-45 min",
					type: "Japanese",
					latitude: "40.7135",
					longitude: "-74.0065",
					distance: "3.2",
				},
				{
					id: "rest_4",
					name: "Taco Bell",
					image:
						"https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=100&q=80",
					rating: "4.6",
					deliveryTime: "20-35 min",
					type: "Mexican",
					latitude: "40.7125",
					longitude: "-74.0075",
					distance: "2.1",
				},
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${restaurants.length} restaurants`);

		// Seed Dishes
		const dishes = await db
			.insert(dish)
			.values([
				{
					id: "dish_1",
					name: "Spicy Tomato Pizza",
					price: "250.00",
					image:
						"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80",
					rating: "4.8",
					deliveryTime: "25-30 min",
					discount: "15% Off",
					categoryId: "cat_1",
					restaurantId: "rest_1",
					available: true,
				},
				{
					id: "dish_2",
					name: "Red Sauce Pasta",
					price: "350.00",
					image:
						"https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=500&q=80",
					rating: "5.0",
					deliveryTime: "25-30 min",
					discount: "10% Off",
					categoryId: "cat_1",
					restaurantId: "rest_1",
					available: true,
				},
				{
					id: "dish_3",
					name: "Supreme Burger",
					price: "200.00",
					image:
						"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80",
					rating: "4.8",
					deliveryTime: "25-30 min",
					discount: "15% Off",
					categoryId: "cat_1",
					restaurantId: "rest_2",
					available: true,
				},
				{
					id: "dish_4",
					name: "Chicken Wings",
					price: "220.00",
					image:
						"https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=500&q=80",
					rating: "5.0",
					deliveryTime: "25-30 min",
					discount: "10% Off",
					categoryId: "cat_1",
					restaurantId: "rest_2",
					available: true,
				},
				{
					id: "dish_5",
					name: "Meat Burger",
					price: "150.00",
					image:
						"https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80",
					rating: "4.5",
					deliveryTime: "30 min",
					distance: "10 km",
					categoryId: "cat_1",
					restaurantId: "rest_2",
					available: true,
				},
				{
					id: "dish_6",
					name: "Pasta with Tomato",
					price: "230.00",
					image:
						"https://images.unsplash.com/photo-1626844131082-256783844137?auto=format&fit=crop&w=500&q=80",
					rating: "4.7",
					deliveryTime: "45 min",
					distance: "15 km",
					categoryId: "cat_1",
					restaurantId: "rest_1",
					available: true,
				},
				{
					id: "dish_7",
					name: "Fish Burger",
					price: "130.00",
					image:
						"https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=500&q=80",
					rating: "4.2",
					deliveryTime: "25 min",
					distance: "8 km",
					categoryId: "cat_1",
					restaurantId: "rest_2",
					available: true,
				},
				{
					id: "dish_8",
					name: "Cheese Pizza",
					price: "130.00",
					image:
						"https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80",
					rating: "4.6",
					deliveryTime: "35 min",
					distance: "12 km",
					categoryId: "cat_1",
					restaurantId: "rest_1",
					available: true,
				},
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${dishes.length} dishes`);

		// Seed Special Offers
		const offers = await db
			.insert(specialOffer)
			.values([
				{
					id: "offer_1",
					title: "50% Off",
					subtitle: "On your first order",
					code: "WELCOME50",
					discount: "50%",
					bg: "bg-orange-50",
					text: "text-orange-600",
					icon: "🎁",
					active: true,
				},
				{
					id: "offer_2",
					title: "Free Delivery",
					subtitle: "Orders over $50",
					code: "FREEDEL",
					discount: "Free",
					bg: "bg-red-50",
					text: "text-red-600",
					icon: "🛵",
					active: true,
				},
				{
					id: "offer_3",
					title: "20% Cashback",
					subtitle: "Pay with Wallet",
					code: "WALLET20",
					discount: "20%",
					bg: "bg-yellow-50",
					text: "text-yellow-600",
					icon: "💰",
					active: true,
				},
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${offers.length} special offers`);

		console.log("🎉 Database seeding completed successfully!");
	} catch (error) {
		console.error("❌ Error seeding database:", error);
		process.exit(1);
	}
}

seed();
