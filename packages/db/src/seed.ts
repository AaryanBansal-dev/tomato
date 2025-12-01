import { db, category, restaurant, dish, specialOffer, cuisine } from "@tomato/db";

async function seed() {
	console.log("🌱 Seeding database...");

	try {
		// Seed Cuisines
		const cuisines = await db
			.insert(cuisine)
			.values([
				{ id: "cuisine_italian", name: "Italian", icon: "🇮🇹", description: "Classic Italian cuisine with pasta, pizza and more" },
				{ id: "cuisine_american", name: "American", icon: "🇺🇸", description: "Classic American comfort food" },
				{ id: "cuisine_japanese", name: "Japanese", icon: "🇯🇵", description: "Traditional and modern Japanese dishes" },
				{ id: "cuisine_mexican", name: "Mexican", icon: "🇲🇽", description: "Authentic Mexican flavors" },
				{ id: "cuisine_chinese", name: "Chinese", icon: "🇨🇳", description: "Traditional Chinese cuisine" },
				{ id: "cuisine_indian", name: "Indian", icon: "🇮🇳", description: "Spicy and flavorful Indian dishes" },
				{ id: "cuisine_thai", name: "Thai", icon: "🇹🇭", description: "Aromatic Thai food" },
				{ id: "cuisine_mediterranean", name: "Mediterranean", icon: "🌿", description: "Healthy Mediterranean cuisine" },
				{ id: "cuisine_korean", name: "Korean", icon: "🇰🇷", description: "Korean BBQ and more" },
				{ id: "cuisine_french", name: "French", icon: "🇫🇷", description: "Fine French cuisine" },
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${cuisines.length} cuisines`);

		// Seed Categories
		const categories = await db
			.insert(category)
			.values([
				{ id: "cat_1", name: "Popular", icon: "❤️", count: "280+ options", description: "Most loved dishes", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400" },
				{ id: "cat_2", name: "Fast Delivery", icon: "🚚", count: "1220+ options", description: "Quick delivery guaranteed", image: "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=400" },
				{ id: "cat_3", name: "Dine in", icon: "🍽️", count: "150+ options", description: "Restaurant dining experience", image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400" },
				{ id: "cat_4", name: "High Class", icon: "💎", count: "50+ options", description: "Premium dining", image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400" },
				{ id: "cat_5", name: "Nearest", icon: "📍", count: "100+ options", description: "Closest to you", image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400" },
				{ id: "cat_pizza", name: "Pizza", icon: "🍕", count: "120+ options", description: "Delicious pizzas", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400" },
				{ id: "cat_burger", name: "Burgers", icon: "🍔", count: "85+ options", description: "Juicy burgers", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400" },
				{ id: "cat_sushi", name: "Sushi", icon: "🍣", count: "60+ options", description: "Fresh sushi rolls", image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400" },
				{ id: "cat_pasta", name: "Pasta", icon: "🍝", count: "75+ options", description: "Italian pasta", image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400" },
				{ id: "cat_dessert", name: "Desserts", icon: "🍰", count: "90+ options", description: "Sweet treats", image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400" },
				{ id: "cat_drinks", name: "Drinks", icon: "🥤", count: "110+ options", description: "Refreshing beverages", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400" },
				{ id: "cat_healthy", name: "Healthy", icon: "🥗", count: "65+ options", description: "Nutritious meals", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400" },
				{ id: "cat_breakfast", name: "Breakfast", icon: "🥞", count: "55+ options", description: "Morning favorites", image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400" },
				{ id: "cat_chicken", name: "Chicken", icon: "🍗", count: "95+ options", description: "Chicken dishes", image: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400" },
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${categories.length} categories`);

		// Seed Restaurants
		const restaurants = await db
			.insert(restaurant)
			.values([
				{
					id: "rest_1", name: "Italian Hub", cuisineId: "cuisine_italian", type: "Italian",
					image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400",
					coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
					rating: "4.8", reviewCount: 324, deliveryTime: "20-30 min", distance: "2.5",
					description: "Authentic Italian cuisine with fresh ingredients",
					address: "123 Main St, New York, NY", phone: "+1 234 567 8901",
					minOrder: "15.00", deliveryFee: "2.99", isOpen: true, isFeatured: true,
				},
				{
					id: "rest_2", name: "Burger Palace", cuisineId: "cuisine_american", type: "Fast Food",
					image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400",
					coverImage: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=800",
					rating: "4.5", reviewCount: 567, deliveryTime: "15-25 min", distance: "1.8",
					description: "The best burgers in town, made with 100% Angus beef",
					address: "456 Oak Ave, New York, NY", phone: "+1 234 567 8902",
					minOrder: "10.00", deliveryFee: "1.99", isOpen: true, isFeatured: true,
				},
				{
					id: "rest_3", name: "Sushi Master", cuisineId: "cuisine_japanese", type: "Japanese",
					image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400",
					coverImage: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=800",
					rating: "4.9", reviewCount: 421, deliveryTime: "30-45 min", distance: "3.2",
					description: "Premium sushi and Japanese cuisine by master chefs",
					address: "789 Sushi Lane, New York, NY", phone: "+1 234 567 8903",
					minOrder: "25.00", deliveryFee: "3.99", isOpen: true, isFeatured: true,
				},
				{
					id: "rest_4", name: "Taco Fiesta", cuisineId: "cuisine_mexican", type: "Mexican",
					image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400",
					coverImage: "https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?w=800",
					rating: "4.6", reviewCount: 289, deliveryTime: "20-35 min", distance: "2.1",
					description: "Authentic Mexican street food and traditional dishes",
					address: "321 Taco Blvd, New York, NY", phone: "+1 234 567 8904",
					minOrder: "12.00", deliveryFee: "2.49", isOpen: true, isFeatured: false,
				},
				{
					id: "rest_5", name: "Dragon Palace", cuisineId: "cuisine_chinese", type: "Chinese",
					image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400",
					coverImage: "https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=800",
					rating: "4.4", reviewCount: 512, deliveryTime: "25-40 min", distance: "2.8",
					description: "Traditional Chinese dishes with modern flair",
					address: "555 Dragon St, New York, NY", phone: "+1 234 567 8905",
					minOrder: "15.00", deliveryFee: "2.99", isOpen: true, isFeatured: false,
				},
				{
					id: "rest_6", name: "Spice Garden", cuisineId: "cuisine_indian", type: "Indian",
					image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400",
					coverImage: "https://images.unsplash.com/photo-1517244683847-7456b63c5969?w=800",
					rating: "4.7", reviewCount: 378, deliveryTime: "30-45 min", distance: "3.5",
					description: "Aromatic Indian curries and tandoori specialties",
					address: "777 Curry Lane, New York, NY", phone: "+1 234 567 8906",
					minOrder: "18.00", deliveryFee: "2.99", isOpen: true, isFeatured: true,
				},
				{
					id: "rest_7", name: "Thai Orchid", cuisineId: "cuisine_thai", type: "Thai",
					image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400",
					coverImage: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800",
					rating: "4.5", reviewCount: 256, deliveryTime: "25-35 min", distance: "2.9",
					description: "Authentic Thai flavors from Bangkok's streets",
					address: "888 Thai Ave, New York, NY", phone: "+1 234 567 8907",
					minOrder: "14.00", deliveryFee: "2.49", isOpen: true, isFeatured: false,
				},
				{
					id: "rest_8", name: "Mediterranean Delight", cuisineId: "cuisine_mediterranean", type: "Mediterranean",
					image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400",
					coverImage: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
					rating: "4.6", reviewCount: 198, deliveryTime: "20-30 min", distance: "2.3",
					description: "Fresh and healthy Mediterranean cuisine",
					address: "999 Olive St, New York, NY", phone: "+1 234 567 8908",
					minOrder: "16.00", deliveryFee: "2.49", isOpen: true, isFeatured: false,
				},
				{
					id: "rest_9", name: "Seoul Kitchen", cuisineId: "cuisine_korean", type: "Korean",
					image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400",
					coverImage: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=800",
					rating: "4.8", reviewCount: 312, deliveryTime: "30-40 min", distance: "3.1",
					description: "Korean BBQ and traditional Korean dishes",
					address: "111 Seoul St, New York, NY", phone: "+1 234 567 8909",
					minOrder: "20.00", deliveryFee: "3.49", isOpen: true, isFeatured: true,
				},
				{
					id: "rest_10", name: "Le Petit Bistro", cuisineId: "cuisine_french", type: "French",
					image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=400",
					coverImage: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800",
					rating: "4.9", reviewCount: 167, deliveryTime: "35-50 min", distance: "4.2",
					description: "Fine French dining experience at home",
					address: "222 Paris Blvd, New York, NY", phone: "+1 234 567 8910",
					minOrder: "30.00", deliveryFee: "4.99", isOpen: true, isFeatured: true,
				},
				{
					id: "rest_11", name: "Pizza Express", cuisineId: "cuisine_italian", type: "Italian",
					image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400",
					coverImage: "https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=800",
					rating: "4.3", reviewCount: 643, deliveryTime: "15-25 min", distance: "1.5",
					description: "Fast and delicious pizzas delivered to your door",
					address: "333 Pizza Lane, New York, NY", phone: "+1 234 567 8911",
					minOrder: "12.00", deliveryFee: "1.99", isOpen: true, isFeatured: false,
				},
				{
					id: "rest_12", name: "Green Bowl", cuisineId: "cuisine_mediterranean", type: "Healthy",
					image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
					coverImage: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800",
					rating: "4.7", reviewCount: 234, deliveryTime: "20-30 min", distance: "2.0",
					description: "Healthy salads, bowls and smoothies",
					address: "444 Health Way, New York, NY", phone: "+1 234 567 8912",
					minOrder: "10.00", deliveryFee: "2.49", isOpen: true, isFeatured: false,
				},
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${restaurants.length} restaurants`);

		// Seed Dishes - Comprehensive list
		const dishes = await db
			.insert(dish)
			.values([
				// Italian Hub dishes
				{ id: "dish_1", name: "Margherita Pizza", price: "18.99", originalPrice: "22.99", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500", rating: "4.8", deliveryTime: "25-30 min", discount: "15% Off", categoryId: "cat_pizza", restaurantId: "rest_1", available: true, isVeg: true, isBestseller: true, isTrending: true, description: "Classic Italian pizza with fresh mozzarella and basil", calories: "850", preparationTime: 20, ingredients: "Dough, Tomato sauce, Mozzarella, Basil", servingSize: "12 inch" },
				{ id: "dish_2", name: "Spaghetti Carbonara", price: "16.99", image: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500", rating: "4.9", deliveryTime: "25-30 min", categoryId: "cat_pasta", restaurantId: "rest_1", available: true, isBestseller: true, description: "Creamy pasta with pancetta and parmesan", calories: "720", preparationTime: 18, ingredients: "Spaghetti, Eggs, Pancetta, Parmesan, Black pepper" },
				{ id: "dish_3", name: "Pepperoni Pizza", price: "21.99", image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500", rating: "4.7", deliveryTime: "25-30 min", categoryId: "cat_pizza", restaurantId: "rest_1", available: true, isTrending: true, description: "Loaded with spicy pepperoni slices", calories: "920", preparationTime: 22, isSpicy: true },
				{ id: "dish_4", name: "Fettuccine Alfredo", price: "15.99", image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=500", rating: "4.6", deliveryTime: "20-25 min", categoryId: "cat_pasta", restaurantId: "rest_1", available: true, isVeg: true, description: "Creamy white sauce pasta", calories: "680" },
				{ id: "dish_5", name: "Lasagna", price: "19.99", image: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=500", rating: "4.8", deliveryTime: "30-35 min", categoryId: "cat_pasta", restaurantId: "rest_1", available: true, isBestseller: true, description: "Layers of pasta, meat sauce, and cheese", calories: "890" },
				{ id: "dish_6", name: "Tiramisu", price: "8.99", image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500", rating: "4.9", deliveryTime: "10 min", categoryId: "cat_dessert", restaurantId: "rest_1", available: true, isVeg: true, isTrending: true, description: "Classic Italian coffee dessert", calories: "420" },

				// Burger Palace dishes
				{ id: "dish_7", name: "Classic Cheeseburger", price: "12.99", originalPrice: "14.99", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500", rating: "4.6", deliveryTime: "15-20 min", discount: "15% Off", categoryId: "cat_burger", restaurantId: "rest_2", available: true, isBestseller: true, isTrending: true, description: "Angus beef patty with American cheese", calories: "750" },
				{ id: "dish_8", name: "Bacon BBQ Burger", price: "15.99", image: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=500", rating: "4.7", deliveryTime: "15-20 min", categoryId: "cat_burger", restaurantId: "rest_2", available: true, isTrending: true, description: "Topped with crispy bacon and BBQ sauce", calories: "920" },
				{ id: "dish_9", name: "Mushroom Swiss Burger", price: "14.99", image: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=500", rating: "4.5", deliveryTime: "15-20 min", categoryId: "cat_burger", restaurantId: "rest_2", available: true, description: "Sautéed mushrooms with Swiss cheese", calories: "780" },
				{ id: "dish_10", name: "Crispy Chicken Sandwich", price: "11.99", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500", rating: "4.6", deliveryTime: "15-20 min", categoryId: "cat_chicken", restaurantId: "rest_2", available: true, isBestseller: true, description: "Crispy fried chicken with pickles", calories: "680" },
				{ id: "dish_11", name: "Loaded Fries", price: "8.99", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500", rating: "4.4", deliveryTime: "10-15 min", categoryId: "cat_1", restaurantId: "rest_2", available: true, isVeg: true, description: "Fries topped with cheese and bacon bits", calories: "520" },
				{ id: "dish_12", name: "Milkshake", price: "5.99", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500", rating: "4.5", deliveryTime: "5-10 min", categoryId: "cat_drinks", restaurantId: "rest_2", available: true, isVeg: true, description: "Creamy vanilla milkshake", calories: "380" },

				// Sushi Master dishes
				{ id: "dish_13", name: "Dragon Roll", price: "16.99", image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500", rating: "4.9", deliveryTime: "30-35 min", categoryId: "cat_sushi", restaurantId: "rest_3", available: true, isBestseller: true, isTrending: true, description: "Eel, avocado, and cucumber roll", calories: "380" },
				{ id: "dish_14", name: "Salmon Sashimi", price: "18.99", image: "https://images.unsplash.com/photo-1534482421-64566f976cfa?w=500", rating: "4.9", deliveryTime: "25-30 min", categoryId: "cat_sushi", restaurantId: "rest_3", available: true, isBestseller: true, description: "Fresh salmon slices", calories: "220" },
				{ id: "dish_15", name: "Spicy Tuna Roll", price: "14.99", image: "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=500", rating: "4.7", deliveryTime: "25-30 min", categoryId: "cat_sushi", restaurantId: "rest_3", available: true, isSpicy: true, isTrending: true, description: "Spicy tuna with sriracha mayo", calories: "320" },
				{ id: "dish_16", name: "Tempura Udon", price: "15.99", image: "https://images.unsplash.com/photo-1618841557871-b4664fbf0cb3?w=500", rating: "4.6", deliveryTime: "30-35 min", categoryId: "cat_1", restaurantId: "rest_3", available: true, description: "Udon noodles with crispy tempura", calories: "580" },
				{ id: "dish_17", name: "Miso Soup", price: "4.99", image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=500", rating: "4.5", deliveryTime: "15-20 min", categoryId: "cat_1", restaurantId: "rest_3", available: true, isVeg: true, description: "Traditional Japanese soup", calories: "80" },
				{ id: "dish_18", name: "California Roll", price: "12.99", image: "https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=500", rating: "4.6", deliveryTime: "25-30 min", categoryId: "cat_sushi", restaurantId: "rest_3", available: true, isVeg: false, description: "Crab, avocado, and cucumber", calories: "280" },

				// Taco Fiesta dishes
				{ id: "dish_19", name: "Beef Tacos", price: "11.99", originalPrice: "13.99", image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=500", rating: "4.6", deliveryTime: "20-25 min", discount: "15% Off", categoryId: "cat_1", restaurantId: "rest_4", available: true, isBestseller: true, isSpicy: true, description: "3 soft tacos with seasoned beef", calories: "520" },
				{ id: "dish_20", name: "Chicken Quesadilla", price: "10.99", image: "https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=500", rating: "4.5", deliveryTime: "15-20 min", categoryId: "cat_1", restaurantId: "rest_4", available: true, description: "Grilled chicken with melted cheese", calories: "650" },
				{ id: "dish_21", name: "Burrito Bowl", price: "13.99", image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500", rating: "4.7", deliveryTime: "20-25 min", categoryId: "cat_1", restaurantId: "rest_4", available: true, isTrending: true, description: "Rice, beans, meat, and toppings", calories: "720" },
				{ id: "dish_22", name: "Guacamole & Chips", price: "7.99", image: "https://images.unsplash.com/photo-1615870216519-2f9fa575fa5c?w=500", rating: "4.6", deliveryTime: "10-15 min", categoryId: "cat_1", restaurantId: "rest_4", available: true, isVeg: true, description: "Fresh guacamole with tortilla chips", calories: "380" },
				{ id: "dish_23", name: "Nachos Supreme", price: "12.99", image: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=500", rating: "4.5", deliveryTime: "15-20 min", categoryId: "cat_1", restaurantId: "rest_4", available: true, description: "Loaded nachos with all toppings", calories: "890" },

				// Dragon Palace dishes
				{ id: "dish_24", name: "Kung Pao Chicken", price: "14.99", image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500", rating: "4.5", deliveryTime: "25-30 min", categoryId: "cat_chicken", restaurantId: "rest_5", available: true, isBestseller: true, isSpicy: true, description: "Spicy stir-fried chicken with peanuts", calories: "580" },
				{ id: "dish_25", name: "Sweet & Sour Pork", price: "15.99", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=500", rating: "4.4", deliveryTime: "25-30 min", categoryId: "cat_1", restaurantId: "rest_5", available: true, description: "Crispy pork in tangy sauce", calories: "620" },
				{ id: "dish_26", name: "Fried Rice", price: "11.99", image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500", rating: "4.3", deliveryTime: "20-25 min", categoryId: "cat_1", restaurantId: "rest_5", available: true, description: "Wok-fried rice with vegetables", calories: "480" },
				{ id: "dish_27", name: "Dim Sum Platter", price: "18.99", image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500", rating: "4.7", deliveryTime: "30-35 min", categoryId: "cat_1", restaurantId: "rest_5", available: true, isTrending: true, description: "Assorted steamed dumplings", calories: "420" },
				{ id: "dish_28", name: "General Tso's Chicken", price: "13.99", image: "https://images.unsplash.com/photo-1609183480237-ccf8cca23254?w=500", rating: "4.6", deliveryTime: "25-30 min", categoryId: "cat_chicken", restaurantId: "rest_5", available: true, isBestseller: true, isSpicy: true, description: "Crispy chicken in sweet spicy sauce", calories: "650" },

				// Spice Garden dishes
				{ id: "dish_29", name: "Butter Chicken", price: "16.99", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500", rating: "4.8", deliveryTime: "30-35 min", categoryId: "cat_1", restaurantId: "rest_6", available: true, isBestseller: true, isTrending: true, description: "Creamy tomato-based curry", calories: "620" },
				{ id: "dish_30", name: "Chicken Tikka Masala", price: "17.99", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500", rating: "4.9", deliveryTime: "30-35 min", categoryId: "cat_chicken", restaurantId: "rest_6", available: true, isBestseller: true, isSpicy: true, description: "Grilled chicken in spiced gravy", calories: "580" },
				{ id: "dish_31", name: "Palak Paneer", price: "14.99", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=500", rating: "4.6", deliveryTime: "25-30 min", categoryId: "cat_1", restaurantId: "rest_6", available: true, isVeg: true, description: "Spinach curry with cottage cheese", calories: "420" },
				{ id: "dish_32", name: "Biryani", price: "15.99", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500", rating: "4.8", deliveryTime: "35-40 min", categoryId: "cat_1", restaurantId: "rest_6", available: true, isTrending: true, description: "Fragrant rice with spiced meat", calories: "680" },
				{ id: "dish_33", name: "Samosas", price: "6.99", image: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=500", rating: "4.5", deliveryTime: "15-20 min", categoryId: "cat_1", restaurantId: "rest_6", available: true, isVeg: true, description: "Crispy pastry with spiced filling", calories: "280" },
				{ id: "dish_34", name: "Naan Bread", price: "3.99", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500", rating: "4.4", deliveryTime: "10-15 min", categoryId: "cat_1", restaurantId: "rest_6", available: true, isVeg: true, description: "Fresh baked Indian bread", calories: "180" },

				// Thai Orchid dishes
				{ id: "dish_35", name: "Pad Thai", price: "14.99", image: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=500", rating: "4.7", deliveryTime: "25-30 min", categoryId: "cat_1", restaurantId: "rest_7", available: true, isBestseller: true, isTrending: true, description: "Classic Thai stir-fried noodles", calories: "520" },
				{ id: "dish_36", name: "Green Curry", price: "15.99", image: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=500", rating: "4.6", deliveryTime: "25-30 min", categoryId: "cat_1", restaurantId: "rest_7", available: true, isSpicy: true, description: "Creamy coconut curry", calories: "480" },
				{ id: "dish_37", name: "Tom Yum Soup", price: "9.99", image: "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=500", rating: "4.5", deliveryTime: "20-25 min", categoryId: "cat_1", restaurantId: "rest_7", available: true, isSpicy: true, description: "Spicy and sour Thai soup", calories: "180" },
				{ id: "dish_38", name: "Mango Sticky Rice", price: "7.99", image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=500", rating: "4.8", deliveryTime: "15-20 min", categoryId: "cat_dessert", restaurantId: "rest_7", available: true, isVeg: true, isTrending: true, description: "Sweet Thai dessert", calories: "380" },

				// Seoul Kitchen dishes
				{ id: "dish_39", name: "Korean BBQ Platter", price: "28.99", image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=500", rating: "4.9", deliveryTime: "35-40 min", categoryId: "cat_1", restaurantId: "rest_9", available: true, isBestseller: true, isTrending: true, description: "Assorted grilled meats", calories: "920" },
				{ id: "dish_40", name: "Bibimbap", price: "14.99", image: "https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=500", rating: "4.7", deliveryTime: "25-30 min", categoryId: "cat_1", restaurantId: "rest_9", available: true, isBestseller: true, description: "Mixed rice bowl with vegetables", calories: "580" },
				{ id: "dish_41", name: "Kimchi Fried Rice", price: "12.99", image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=500", rating: "4.5", deliveryTime: "20-25 min", categoryId: "cat_1", restaurantId: "rest_9", available: true, isSpicy: true, description: "Fried rice with fermented kimchi", calories: "520" },
				{ id: "dish_42", name: "Korean Fried Chicken", price: "16.99", image: "https://images.unsplash.com/photo-1575932444877-5106bee2a599?w=500", rating: "4.8", deliveryTime: "25-30 min", categoryId: "cat_chicken", restaurantId: "rest_9", available: true, isTrending: true, description: "Crispy double-fried chicken", calories: "680" },

				// Le Petit Bistro dishes
				{ id: "dish_43", name: "Coq au Vin", price: "26.99", image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=500", rating: "4.9", deliveryTime: "40-45 min", categoryId: "cat_1", restaurantId: "rest_10", available: true, isBestseller: true, description: "Braised chicken in wine sauce", calories: "720" },
				{ id: "dish_44", name: "French Onion Soup", price: "12.99", image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=500", rating: "4.8", deliveryTime: "25-30 min", categoryId: "cat_1", restaurantId: "rest_10", available: true, isVeg: true, description: "Classic soup with cheese croutons", calories: "380" },
				{ id: "dish_45", name: "Crème Brûlée", price: "9.99", image: "https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=500", rating: "4.9", deliveryTime: "15-20 min", categoryId: "cat_dessert", restaurantId: "rest_10", available: true, isVeg: true, isTrending: true, description: "Caramelized custard dessert", calories: "320" },
				{ id: "dish_46", name: "Croissants", price: "5.99", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500", rating: "4.7", deliveryTime: "10-15 min", categoryId: "cat_breakfast", restaurantId: "rest_10", available: true, isVeg: true, description: "Buttery French pastries", calories: "280" },

				// Pizza Express dishes
				{ id: "dish_47", name: "Hawaiian Pizza", price: "17.99", image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=500", rating: "4.4", deliveryTime: "20-25 min", categoryId: "cat_pizza", restaurantId: "rest_11", available: true, description: "Ham and pineapple pizza", calories: "780" },
				{ id: "dish_48", name: "BBQ Chicken Pizza", price: "19.99", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500", rating: "4.6", deliveryTime: "20-25 min", categoryId: "cat_pizza", restaurantId: "rest_11", available: true, isTrending: true, description: "BBQ sauce with grilled chicken", calories: "850" },
				{ id: "dish_49", name: "Veggie Supreme", price: "16.99", image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500", rating: "4.5", deliveryTime: "20-25 min", categoryId: "cat_pizza", restaurantId: "rest_11", available: true, isVeg: true, description: "Loaded with fresh vegetables", calories: "680" },
				{ id: "dish_50", name: "Garlic Bread", price: "5.99", image: "https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=500", rating: "4.4", deliveryTime: "10-15 min", categoryId: "cat_1", restaurantId: "rest_11", available: true, isVeg: true, description: "Crispy garlic bread with herbs", calories: "280" },

				// Green Bowl dishes
				{ id: "dish_51", name: "Buddha Bowl", price: "14.99", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500", rating: "4.8", deliveryTime: "15-20 min", categoryId: "cat_healthy", restaurantId: "rest_12", available: true, isVeg: true, isBestseller: true, isTrending: true, description: "Nutritious grain and veggie bowl", calories: "420" },
				{ id: "dish_52", name: "Acai Bowl", price: "12.99", image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=500", rating: "4.7", deliveryTime: "10-15 min", categoryId: "cat_breakfast", restaurantId: "rest_12", available: true, isVeg: true, isTrending: true, description: "Acai blend with fresh toppings", calories: "380" },
				{ id: "dish_53", name: "Greek Salad", price: "11.99", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500", rating: "4.6", deliveryTime: "10-15 min", categoryId: "cat_healthy", restaurantId: "rest_12", available: true, isVeg: true, description: "Fresh Mediterranean salad", calories: "280" },
				{ id: "dish_54", name: "Smoothie Bowl", price: "10.99", image: "https://images.unsplash.com/photo-1501959915551-4e8d30928317?w=500", rating: "4.5", deliveryTime: "10-15 min", categoryId: "cat_breakfast", restaurantId: "rest_12", available: true, isVeg: true, description: "Blended fruits with granola", calories: "320" },
				{ id: "dish_55", name: "Green Detox Juice", price: "7.99", image: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=500", rating: "4.4", deliveryTime: "5-10 min", categoryId: "cat_drinks", restaurantId: "rest_12", available: true, isVeg: true, description: "Fresh pressed green vegetables", calories: "120" },

				// More popular dishes
				{ id: "dish_56", name: "Wings Platter", price: "15.99", image: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500", rating: "4.6", deliveryTime: "20-25 min", discount: "10% Off", categoryId: "cat_chicken", restaurantId: "rest_2", available: true, isBestseller: true, isSpicy: true, description: "12 crispy wings with 3 sauces", calories: "720" },
				{ id: "dish_57", name: "Chocolate Lava Cake", price: "8.99", image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500", rating: "4.9", deliveryTime: "15-20 min", categoryId: "cat_dessert", restaurantId: "rest_10", available: true, isVeg: true, isTrending: true, description: "Warm chocolate cake with molten center", calories: "480" },
				{ id: "dish_58", name: "Avocado Toast", price: "9.99", image: "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=500", rating: "4.5", deliveryTime: "10-15 min", categoryId: "cat_breakfast", restaurantId: "rest_12", available: true, isVeg: true, isTrending: true, description: "Smashed avocado on sourdough", calories: "320" },
				{ id: "dish_59", name: "Chicken Caesar Salad", price: "13.99", image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500", rating: "4.6", deliveryTime: "15-20 min", categoryId: "cat_healthy", restaurantId: "rest_12", available: true, description: "Grilled chicken with romaine lettuce", calories: "380" },
				{ id: "dish_60", name: "Iced Coffee", price: "4.99", image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500", rating: "4.4", deliveryTime: "5-10 min", categoryId: "cat_drinks", restaurantId: "rest_2", available: true, isVeg: true, description: "Cold brewed coffee on ice", calories: "80" },
			])
			.onConflictDoNothing()
			.returning();

		console.log(`✅ Created ${dishes.length} dishes`);

		// Seed Special Offers
		const offers = await db
			.insert(specialOffer)
			.values([
				{ id: "offer_1", title: "50% Off", subtitle: "On your first order", code: "WELCOME50", discount: "50%", bg: "bg-orange-50", text: "text-orange-600", icon: "🎁", active: true },
				{ id: "offer_2", title: "Free Delivery", subtitle: "Orders over $30", code: "FREEDEL30", discount: "Free", bg: "bg-red-50", text: "text-red-600", icon: "🛵", active: true },
				{ id: "offer_3", title: "20% Cashback", subtitle: "Pay with Wallet", code: "WALLET20", discount: "20%", bg: "bg-yellow-50", text: "text-yellow-600", icon: "💰", active: true },
				{ id: "offer_4", title: "Buy 2 Get 1", subtitle: "On all pizzas", code: "PIZZA321", discount: "33%", bg: "bg-green-50", text: "text-green-600", icon: "🍕", active: true },
				{ id: "offer_5", title: "$5 Off", subtitle: "Orders over $25", code: "SAVE5", discount: "$5", bg: "bg-blue-50", text: "text-blue-600", icon: "💵", active: true },
				{ id: "offer_6", title: "Happy Hour", subtitle: "3PM - 6PM daily", code: "HAPPYHOUR", discount: "25%", bg: "bg-purple-50", text: "text-purple-600", icon: "🕒", active: true },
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
