import { relations } from "drizzle-orm";
import {
	pgTable,
	text,
	timestamp,
	index,
	integer,
	decimal,
	boolean,
	unique,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

// Cuisines table (for filtering)
export const cuisine = pgTable(
	"cuisine",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull().unique(),
		icon: text("icon"),
		description: text("description"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [index("cuisine_name_idx").on(table.name)],
);

// Categories table
export const category = pgTable(
	"category",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		icon: text("icon"),
		count: text("count").default("0+"),
		image: text("image"),
		description: text("description"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [index("category_name_idx").on(table.name)],
);

// Restaurants table
export const restaurant = pgTable(
	"restaurant",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		image: text("image"),
		coverImage: text("cover_image"),
		rating: decimal("rating", { precision: 3, scale: 1 }).default("4.5"),
		reviewCount: integer("review_count").default(0),
		deliveryTime: text("delivery_time").default("20-30 min"),
		type: text("type").notNull(), // Italian, Fast Food, etc
		cuisineId: text("cuisine_id").references(() => cuisine.id, {
			onDelete: "set null",
		}),
		description: text("description"),
		address: text("address"),
		phone: text("phone"),
		latitude: decimal("latitude", { precision: 10, scale: 8 }),
		longitude: decimal("longitude", { precision: 11, scale: 8 }),
		distance: decimal("distance", { precision: 5, scale: 2 }),
		minOrder: decimal("min_order", { precision: 10, scale: 2 }).default("0"),
		deliveryFee: decimal("delivery_fee", { precision: 10, scale: 2 }).default("0"),
		isOpen: boolean("is_open").default(true),
		isFeatured: boolean("is_featured").default(false),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("restaurant_name_idx").on(table.name),
		index("restaurant_cuisine_idx").on(table.cuisineId),
	],
);

// Dishes table
export const dish = pgTable(
	"dish",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		description: text("description"),
		price: decimal("price", { precision: 10, scale: 2 }).notNull(),
		originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
		image: text("image"),
		rating: decimal("rating", { precision: 3, scale: 1 }).default("4.5"),
		reviewCount: integer("review_count").default(0),
		deliveryTime: text("delivery_time").default("25-30 min"),
		discount: text("discount"),
		calories: text("calories"),
		distance: decimal("distance", { precision: 5, scale: 2 }),
		categoryId: text("category_id").references(() => category.id, {
			onDelete: "set null",
		}),
		restaurantId: text("restaurant_id")
			.notNull()
			.references(() => restaurant.id, { onDelete: "cascade" }),
		available: boolean("available").default(true),
		isVeg: boolean("is_veg").default(false),
		isSpicy: boolean("is_spicy").default(false),
		isBestseller: boolean("is_bestseller").default(false),
		isTrending: boolean("is_trending").default(false),
		preparationTime: integer("preparation_time").default(15), // in minutes
		ingredients: text("ingredients"),
		allergens: text("allergens"),
		servingSize: text("serving_size"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("dish_name_idx").on(table.name),
		index("dish_restaurant_id_idx").on(table.restaurantId),
		index("dish_category_id_idx").on(table.categoryId),
		index("dish_trending_idx").on(table.isTrending),
		index("dish_bestseller_idx").on(table.isBestseller),
	],
);

// Special Offers table
export const specialOffer = pgTable(
	"special_offer",
	{
		id: text("id").primaryKey(),
		title: text("title").notNull(),
		subtitle: text("subtitle"),
		code: text("code").notNull().unique(),
		discount: text("discount"),
		bg: text("bg"),
		text: text("text"),
		icon: text("icon"),
		active: boolean("active").default(true),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [index("offer_code_idx").on(table.code)],
);

// Wallet/Balance table
export const wallet = pgTable(
	"wallet",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.unique()
			.references(() => user.id, { onDelete: "cascade" }),
		balance: decimal("balance", { precision: 12, scale: 2 })
			.default("0.00")
			.notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [index("wallet_userId_idx").on(table.userId)],
);

// Orders table
export const order = pgTable(
	"order",
	{
		id: text("id").primaryKey(),
		orderId: text("order_id").notNull().unique(), // ORD-2345 format
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		restaurantId: text("restaurant_id").references(() => restaurant.id, {
			onDelete: "set null",
		}),
		totalAmount: decimal("total_amount", { precision: 10, scale: 2 })
			.notNull(),
		serviceCharge: decimal("service_charge", { precision: 10, scale: 2 })
			.default("0.00"),
		tax: decimal("tax", { precision: 10, scale: 2 }).default("0.00"),
		status: text("status")
			.default("pending")
			.notNull(), // pending, confirmed, preparing, ready, out_for_delivery, delivered, cancelled
		deliveryAddress: text("delivery_address"),
		deliveryInstructions: text("delivery_instructions"),
		paymentMethod: text("payment_method").default("demo"), // polar, wallet, demo
		paymentStatus: text("payment_status").default("pending"), // pending, paid, failed, refunded
		estimatedDelivery: timestamp("estimated_delivery"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("order_userId_idx").on(table.userId),
		index("order_orderId_idx").on(table.orderId),
		index("order_status_idx").on(table.status),
	],
);

// Order Items table
export const orderItem = pgTable(
	"order_item",
	{
		id: text("id").primaryKey(),
		orderId: text("order_id")
			.notNull()
			.references(() => order.id, { onDelete: "cascade" }),
		dishId: text("dish_id")
			.notNull()
			.references(() => dish.id, { onDelete: "restrict" }),
		quantity: integer("quantity").notNull().default(1),
		priceAtTime: decimal("price_at_time", { precision: 10, scale: 2 })
			.notNull(),
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(table) => [index("orderItem_orderId_idx").on(table.orderId)],
);

// Reviews table
export const review = pgTable(
	"review",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		dishId: text("dish_id").references(() => dish.id, { onDelete: "cascade" }),
		restaurantId: text("restaurant_id").references(() => restaurant.id, {
			onDelete: "cascade",
		}),
		orderId: text("order_id").references(() => order.id, { onDelete: "set null" }),
		rating: decimal("rating", { precision: 2, scale: 1 }).notNull(),
		title: text("title"),
		comment: text("comment"),
		images: text("images"), // JSON string of image URLs
		isVerified: boolean("is_verified").default(false),
		helpful: integer("helpful").default(0),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("review_user_idx").on(table.userId),
		index("review_dish_idx").on(table.dishId),
		index("review_restaurant_idx").on(table.restaurantId),
	],
);

// Favorites table
export const favorite = pgTable(
	"favorite",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		dishId: text("dish_id").references(() => dish.id, { onDelete: "cascade" }),
		restaurantId: text("restaurant_id").references(() => restaurant.id, {
			onDelete: "cascade",
		}),
		createdAt: timestamp("created_at").defaultNow().notNull(),
	},
	(table) => [
		index("favorite_user_idx").on(table.userId),
		index("favorite_dish_idx").on(table.dishId),
		index("favorite_restaurant_idx").on(table.restaurantId),
	],
);

// Cart table
export const cart = pgTable(
	"cart",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.unique()
			.references(() => user.id, { onDelete: "cascade" }),
		restaurantId: text("restaurant_id").references(() => restaurant.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [index("cart_user_idx").on(table.userId)],
);

// Cart Items table
export const cartItem = pgTable(
	"cart_item",
	{
		id: text("id").primaryKey(),
		cartId: text("cart_id")
			.notNull()
			.references(() => cart.id, { onDelete: "cascade" }),
		dishId: text("dish_id")
			.notNull()
			.references(() => dish.id, { onDelete: "cascade" }),
		quantity: integer("quantity").notNull().default(1),
		specialInstructions: text("special_instructions"),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("cartItem_cart_idx").on(table.cartId),
		index("cartItem_dish_idx").on(table.dishId),
		unique("cartItem_cart_dish_unique").on(table.cartId, table.dishId),
	],
);

// Address table for delivery
export const address = pgTable(
	"address",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		label: text("label").default("Home"), // Home, Work, Other
		fullAddress: text("full_address").notNull(),
		apartment: text("apartment"),
		landmark: text("landmark"),
		latitude: decimal("latitude", { precision: 10, scale: 8 }),
		longitude: decimal("longitude", { precision: 11, scale: 8 }),
		isDefault: boolean("is_default").default(false),
		createdAt: timestamp("created_at").defaultNow().notNull(),
		updatedAt: timestamp("updated_at")
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [index("address_user_idx").on(table.userId)],
);

// Relations
export const cuisineRelations = relations(cuisine, ({ many }) => ({
	restaurants: many(restaurant),
}));

export const categoryRelations = relations(category, ({ many }) => ({
	dishes: many(dish),
}));

export const restaurantRelations = relations(restaurant, ({ one, many }) => ({
	cuisine: one(cuisine, {
		fields: [restaurant.cuisineId],
		references: [cuisine.id],
	}),
	dishes: many(dish),
	orders: many(order),
	reviews: many(review),
	favorites: many(favorite),
}));

export const dishRelations = relations(dish, ({ one, many }) => ({
	category: one(category, {
		fields: [dish.categoryId],
		references: [category.id],
	}),
	restaurant: one(restaurant, {
		fields: [dish.restaurantId],
		references: [restaurant.id],
	}),
	reviews: many(review),
	favorites: many(favorite),
	cartItems: many(cartItem),
}));

export const walletRelations = relations(wallet, ({ one }) => ({
	user: one(user, {
		fields: [wallet.userId],
		references: [user.id],
	}),
}));

export const orderRelations = relations(order, ({ one, many }) => ({
	user: one(user, {
		fields: [order.userId],
		references: [user.id],
	}),
	restaurant: one(restaurant, {
		fields: [order.restaurantId],
		references: [restaurant.id],
	}),
	items: many(orderItem),
	review: one(review),
}));

export const orderItemRelations = relations(orderItem, ({ one }) => ({
	order: one(order, {
		fields: [orderItem.orderId],
		references: [order.id],
	}),
	dish: one(dish, {
		fields: [orderItem.dishId],
		references: [dish.id],
	}),
}));

export const reviewRelations = relations(review, ({ one }) => ({
	user: one(user, {
		fields: [review.userId],
		references: [user.id],
	}),
	dish: one(dish, {
		fields: [review.dishId],
		references: [dish.id],
	}),
	restaurant: one(restaurant, {
		fields: [review.restaurantId],
		references: [restaurant.id],
	}),
	order: one(order, {
		fields: [review.orderId],
		references: [order.id],
	}),
}));

export const favoriteRelations = relations(favorite, ({ one }) => ({
	user: one(user, {
		fields: [favorite.userId],
		references: [user.id],
	}),
	dish: one(dish, {
		fields: [favorite.dishId],
		references: [dish.id],
	}),
	restaurant: one(restaurant, {
		fields: [favorite.restaurantId],
		references: [restaurant.id],
	}),
}));

export const cartRelations = relations(cart, ({ one, many }) => ({
	user: one(user, {
		fields: [cart.userId],
		references: [user.id],
	}),
	restaurant: one(restaurant, {
		fields: [cart.restaurantId],
		references: [restaurant.id],
	}),
	items: many(cartItem),
}));

export const cartItemRelations = relations(cartItem, ({ one }) => ({
	cart: one(cart, {
		fields: [cartItem.cartId],
		references: [cart.id],
	}),
	dish: one(dish, {
		fields: [cartItem.dishId],
		references: [dish.id],
	}),
}));

export const addressRelations = relations(address, ({ one }) => ({
	user: one(user, {
		fields: [address.userId],
		references: [user.id],
	}),
}));
