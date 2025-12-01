import { protectedProcedure, publicProcedure, router } from "../index";
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import {
	db,
	user,
	category,
	restaurant,
	dish,
	wallet,
	order,
	orderItem,
	specialOffer,
	cuisine,
	favorite,
	cart,
	cartItem,
	review,
	address,
} from "@tomato/db";
import { eq, desc, and, or, like, sql, asc, gte, lte } from "drizzle-orm";
import { z } from "zod";

// Schemas for validation
const updateUserProfileSchema = z.object({
	firstName: z.string().optional(),
	lastName: z.string().optional(),
	image: z.string().optional(),
	phoneNumber: z.string().optional(),
	address: z.string().optional(),
});

const updateWalletSchema = z.object({
	amount: z.number().positive(),
});

const addToCartSchema = z.object({
	dishId: z.string(),
	quantity: z.number().positive().default(1),
	specialInstructions: z.string().optional(),
});

const updateCartItemSchema = z.object({
	cartItemId: z.string(),
	quantity: z.number().positive(),
});

const createReviewSchema = z.object({
	dishId: z.string().optional(),
	restaurantId: z.string().optional(),
	orderId: z.string().optional(),
	rating: z.number().min(1).max(5),
	title: z.string().optional(),
	comment: z.string().optional(),
});

const createAddressSchema = z.object({
	label: z.string().default("Home"),
	fullAddress: z.string(),
	apartment: z.string().optional(),
	landmark: z.string().optional(),
	latitude: z.string().optional(),
	longitude: z.string().optional(),
	isDefault: z.boolean().default(false),
});

export const appRouter = router({
	// Health check
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),

	// Private data check
	privateData: protectedProcedure.query(({ ctx }) => {
		return {
			message: "This is private",
			user: ctx.session.user,
		};
	}),

	// ============== USER PROFILE ==============
	getUserProfile: protectedProcedure.query(async ({ ctx }) => {
		const userProfile = await db
			.select()
			.from(user)
			.where(eq(user.id, ctx.session.user.id))
			.limit(1);

		return userProfile[0] || null;
	}),

	updateUserProfile: protectedProcedure
		.input(updateUserProfileSchema)
		.mutation(async ({ ctx, input }) => {
			const updatedUser = await db
				.update(user)
				.set({
					firstName: input.firstName,
					lastName: input.lastName,
					image: input.image,
					phoneNumber: input.phoneNumber,
					address: input.address,
					updatedAt: new Date(),
				})
				.where(eq(user.id, ctx.session.user.id))
				.returning();

			return updatedUser[0];
		}),

	// ============== CUISINES ==============
	getCuisines: publicProcedure.query(async () => {
		const cuisines = await db.select().from(cuisine);
		return cuisines;
	}),

	// ============== CATEGORIES ==============
	getCategories: publicProcedure.query(async () => {
		const categories = await db.select().from(category);
		return categories;
	}),

	getCategoryById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input }) => {
			const cat = await db
				.select()
				.from(category)
				.where(eq(category.id, input.id))
				.limit(1);
			return cat[0] || null;
		}),

	// ============== RESTAURANTS ==============
	getRestaurants: publicProcedure.query(async () => {
		const restaurants = await db.select().from(restaurant).where(eq(restaurant.isOpen, true));
		return restaurants;
	}),

	getFeaturedRestaurants: publicProcedure.query(async () => {
		const restaurants = await db
			.select()
			.from(restaurant)
			.where(and(eq(restaurant.isOpen, true), eq(restaurant.isFeatured, true)))
			.limit(6);
		return restaurants;
	}),

	getRestaurantById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input }) => {
			const rest = await db
				.select()
				.from(restaurant)
				.where(eq(restaurant.id, input.id))
				.limit(1);

			return rest[0] || null;
		}),

	getRestaurantsByCuisine: publicProcedure
		.input(z.object({ cuisineId: z.string() }))
		.query(async ({ input }) => {
			const restaurants = await db
				.select()
				.from(restaurant)
				.where(and(eq(restaurant.cuisineId, input.cuisineId), eq(restaurant.isOpen, true)));
			return restaurants;
		}),

	// ============== DISHES ==============
	getDishes: publicProcedure.query(async () => {
		const dishes = await db.select().from(dish).where(eq(dish.available, true));
		return dishes;
	}),

	getPopularDishes: publicProcedure
		.input(z.object({ limit: z.number().default(8) }).optional())
		.query(async ({ input }) => {
			const dishes = await db
				.select()
				.from(dish)
				.where(eq(dish.available, true))
				.orderBy(desc(dish.rating))
				.limit(input?.limit || 8);

			return dishes;
		}),

	getTrendingDishes: publicProcedure
		.input(z.object({ limit: z.number().default(8) }).optional())
		.query(async ({ input }) => {
			const dishes = await db
				.select()
				.from(dish)
				.where(and(eq(dish.available, true), eq(dish.isTrending, true)))
				.orderBy(desc(dish.rating))
				.limit(input?.limit || 8);

			return dishes;
		}),

	getBestsellerDishes: publicProcedure
		.input(z.object({ limit: z.number().default(8) }).optional())
		.query(async ({ input }) => {
			const dishes = await db
				.select()
				.from(dish)
				.where(and(eq(dish.available, true), eq(dish.isBestseller, true)))
				.orderBy(desc(dish.rating))
				.limit(input?.limit || 8);

			return dishes;
		}),

	getDishesByCategory: publicProcedure
		.input(z.object({ categoryId: z.string() }))
		.query(async ({ input }) => {
			const dishes = await db
				.select()
				.from(dish)
				.where(
					and(
						eq(dish.categoryId, input.categoryId),
						eq(dish.available, true)
					)
				);

			return dishes;
		}),

	getDishesByRestaurant: publicProcedure
		.input(z.object({ restaurantId: z.string() }))
		.query(async ({ input }) => {
			const dishes = await db
				.select()
				.from(dish)
				.where(eq(dish.restaurantId, input.restaurantId));

			return dishes;
		}),

	getDishById: publicProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input }) => {
			const dishData = await db
				.select()
				.from(dish)
				.where(eq(dish.id, input.id))
				.limit(1);
			return dishData[0] || null;
		}),

	getFilteredDishes: publicProcedure
		.input(
			z.object({
				categoryId: z.string().optional(),
				restaurantId: z.string().optional(),
				cuisineId: z.string().optional(),
				isVeg: z.boolean().optional(),
				isSpicy: z.boolean().optional(),
				minPrice: z.number().optional(),
				maxPrice: z.number().optional(),
				sortBy: z.enum(["price_asc", "price_desc", "rating", "newest"]).optional(),
				limit: z.number().default(20),
				offset: z.number().default(0),
			})
		)
		.query(async ({ input }) => {
			let query = db.select().from(dish).where(eq(dish.available, true)).$dynamic();

			const conditions: any[] = [eq(dish.available, true)];

			if (input.categoryId) {
				conditions.push(eq(dish.categoryId, input.categoryId));
			}
			if (input.restaurantId) {
				conditions.push(eq(dish.restaurantId, input.restaurantId));
			}
			if (input.isVeg !== undefined) {
				conditions.push(eq(dish.isVeg, input.isVeg));
			}
			if (input.isSpicy !== undefined) {
				conditions.push(eq(dish.isSpicy, input.isSpicy));
			}

			const dishes = await db
				.select()
				.from(dish)
				.where(and(...conditions))
				.limit(input.limit)
				.offset(input.offset);

			return dishes;
		}),

	// ============== SPECIAL OFFERS ==============
	getSpecialOffers: publicProcedure.query(async () => {
		const offers = await db
			.select()
			.from(specialOffer)
			.where(eq(specialOffer.active, true));

		return offers;
	}),

	// ============== FAVORITES ==============
	getUserFavorites: protectedProcedure.query(async ({ ctx }) => {
		const favorites = await db
			.select()
			.from(favorite)
			.where(eq(favorite.userId, ctx.session.user.id));

		return favorites;
	}),

	getFavoriteDishes: protectedProcedure.query(async ({ ctx }) => {
		const favDishes = await db
			.select({
				favorite: favorite,
				dish: dish,
			})
			.from(favorite)
			.innerJoin(dish, eq(favorite.dishId, dish.id))
			.where(eq(favorite.userId, ctx.session.user.id));

		return favDishes.map((f) => ({ ...f.dish, favoriteId: f.favorite.id }));
	}),

	toggleFavorite: protectedProcedure
		.input(
			z.object({
				dishId: z.string().optional(),
				restaurantId: z.string().optional(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			// Check if favorite exists
			const conditions: any[] = [eq(favorite.userId, ctx.session.user.id)];
			if (input.dishId) conditions.push(eq(favorite.dishId, input.dishId));
			if (input.restaurantId) conditions.push(eq(favorite.restaurantId, input.restaurantId));

			const existing = await db
				.select()
				.from(favorite)
				.where(and(...conditions))
				.limit(1);

			if (existing.length > 0) {
				// Remove favorite
				await db.delete(favorite).where(eq(favorite.id, existing[0].id));
				return { action: "removed", favoriteId: existing[0].id };
			} else {
				// Add favorite
				const newFavorite = await db
					.insert(favorite)
					.values({
						id: `fav_${ctx.session.user.id}_${Date.now()}`,
						userId: ctx.session.user.id,
						dishId: input.dishId,
						restaurantId: input.restaurantId,
					})
					.returning();
				return { action: "added", favorite: newFavorite[0] };
			}
		}),

	// ============== CART ==============
	getCart: protectedProcedure.query(async ({ ctx }) => {
		// Get or create cart
		let userCart = await db
			.select()
			.from(cart)
			.where(eq(cart.userId, ctx.session.user.id))
			.limit(1);

		if (userCart.length === 0) {
			const newCart = await db
				.insert(cart)
				.values({
					id: `cart_${ctx.session.user.id}`,
					userId: ctx.session.user.id,
				})
				.returning();
			userCart = newCart;
		}

		// Get cart items with dish details
		const items = await db
			.select({
				cartItem: cartItem,
				dish: dish,
			})
			.from(cartItem)
			.innerJoin(dish, eq(cartItem.dishId, dish.id))
			.where(eq(cartItem.cartId, userCart[0].id));

		// Get restaurant info if cart has a restaurant
		let restaurantInfo = null;
		if (userCart[0].restaurantId) {
			const restaurantData = await db
				.select()
				.from(restaurant)
				.where(eq(restaurant.id, userCart[0].restaurantId))
				.limit(1);
			restaurantInfo = restaurantData[0] || null;
		}

		const cartTotal = items.reduce((sum, item) => {
			const price = parseFloat(item.dish.price as string);
			return sum + price * item.cartItem.quantity;
		}, 0);

		return {
			cart: userCart[0],
			restaurant: restaurantInfo,
			items: items.map((i) => ({
				...i.cartItem,
				dish: i.dish,
			})),
			total: cartTotal,
			itemCount: items.reduce((sum, item) => sum + item.cartItem.quantity, 0),
		};
	}),

	addToCart: protectedProcedure
		.input(addToCartSchema)
		.mutation(async ({ ctx, input }) => {
			// Get or create cart
			let userCart = await db
				.select()
				.from(cart)
				.where(eq(cart.userId, ctx.session.user.id))
				.limit(1);

			if (userCart.length === 0) {
				try {
					const newCart = await db
						.insert(cart)
						.values({
							id: `cart_${ctx.session.user.id}`,
							userId: ctx.session.user.id,
						})
						.returning();
					userCart = newCart;
				} catch (e) {
					// Cart might have been created by concurrent request, refetch
					userCart = await db
						.select()
						.from(cart)
						.where(eq(cart.userId, ctx.session.user.id))
						.limit(1);
				}
			}

			// Get dish to find restaurant
			const dishData = await db
				.select()
				.from(dish)
				.where(eq(dish.id, input.dishId))
				.limit(1);

			if (!dishData.length) {
				throw new Error("Dish not found");
			}

			const newRestaurantId = dishData[0].restaurantId;

			// Re-fetch current cart state to get latest restaurantId
			const currentCart = await db
				.select()
				.from(cart)
				.where(eq(cart.id, userCart[0].id))
				.limit(1);

			const currentRestaurantId = currentCart[0]?.restaurantId;

			// Only clear cart if switching to a DIFFERENT restaurant
			if (currentRestaurantId && currentRestaurantId !== newRestaurantId) {
				await db.delete(cartItem).where(eq(cartItem.cartId, userCart[0].id));
			}

			// Update cart restaurant if not set or different
			if (!currentRestaurantId || currentRestaurantId !== newRestaurantId) {
				await db
					.update(cart)
					.set({ restaurantId: newRestaurantId })
					.where(eq(cart.id, userCart[0].id));
			}

			// Check if item already exists in cart
			const existingItem = await db
				.select()
				.from(cartItem)
				.where(
					and(
						eq(cartItem.cartId, userCart[0].id),
						eq(cartItem.dishId, input.dishId)
					)
				)
				.limit(1);

			if (existingItem.length > 0) {
				// Update existing item quantity
				const updated = await db
					.update(cartItem)
					.set({
						quantity: existingItem[0].quantity + input.quantity,
						specialInstructions: input.specialInstructions || existingItem[0].specialInstructions,
					})
					.where(eq(cartItem.id, existingItem[0].id))
					.returning();
				return updated[0];
			}

			// Insert new item
			try {
				const newItem = await db
					.insert(cartItem)
					.values({
						id: `cartItem_${userCart[0].id}_${input.dishId}`,
						cartId: userCart[0].id,
						dishId: input.dishId,
						quantity: input.quantity,
						specialInstructions: input.specialInstructions,
					})
					.returning();
				return newItem[0];
			} catch (e) {
				// Item might have been added by concurrent request, try updating instead
				const existing = await db
					.select()
					.from(cartItem)
					.where(
						and(
							eq(cartItem.cartId, userCart[0].id),
							eq(cartItem.dishId, input.dishId)
						)
					)
					.limit(1);

				if (existing.length > 0) {
					const updated = await db
						.update(cartItem)
						.set({
							quantity: existing[0].quantity + input.quantity,
						})
						.where(eq(cartItem.id, existing[0].id))
						.returning();
					return updated[0];
				}
				throw e;
			}
		}),

	updateCartItem: protectedProcedure
		.input(updateCartItemSchema)
		.mutation(async ({ ctx, input }) => {
			const updated = await db
				.update(cartItem)
				.set({ quantity: input.quantity })
				.where(eq(cartItem.id, input.cartItemId))
				.returning();

			return updated[0];
		}),

	removeFromCart: protectedProcedure
		.input(z.object({ cartItemId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await db.delete(cartItem).where(eq(cartItem.id, input.cartItemId));
			return { success: true };
		}),

	clearCart: protectedProcedure.mutation(async ({ ctx }) => {
		const userCart = await db
			.select()
			.from(cart)
			.where(eq(cart.userId, ctx.session.user.id))
			.limit(1);

		if (userCart.length > 0) {
			await db.delete(cartItem).where(eq(cartItem.cartId, userCart[0].id));
			await db
				.update(cart)
				.set({ restaurantId: null })
				.where(eq(cart.id, userCart[0].id));
		}

		return { success: true };
	}),

	// ============== WALLET ==============
	getWalletBalance: protectedProcedure.query(async ({ ctx }) => {
		const walletData = await db
			.select()
			.from(wallet)
			.where(eq(wallet.userId, ctx.session.user.id))
			.limit(1);

		return walletData[0] || null;
	}),

	topUpWallet: protectedProcedure
		.input(updateWalletSchema)
		.mutation(async ({ ctx, input }) => {
			// Check if wallet exists
			const existingWallet = await db
				.select()
				.from(wallet)
				.where(eq(wallet.userId, ctx.session.user.id))
				.limit(1);

			if (existingWallet.length === 0) {
				// Create new wallet
				const newWallet = await db
					.insert(wallet)
					.values({
						id: `wallet_${ctx.session.user.id}_${Date.now()}`,
						userId: ctx.session.user.id,
						balance: input.amount.toString(),
					})
					.returning();
				return newWallet[0];
			}

			// Update existing wallet
			const updatedWallet = await db
				.update(wallet)
				.set({
					balance: (
						parseFloat(existingWallet[0].balance as unknown as string) +
						input.amount
					).toString(),
					updatedAt: new Date(),
				})
				.where(eq(wallet.userId, ctx.session.user.id))
				.returning();

			return updatedWallet[0];
		}),

	// ============== ORDERS ==============
	getUserOrders: protectedProcedure.query(async ({ ctx }) => {
		const userOrders = await db
			.select()
			.from(order)
			.where(eq(order.userId, ctx.session.user.id))
			.orderBy(desc(order.createdAt));

		return userOrders;
	}),

	getOrderById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const orderData = await db
				.select()
				.from(order)
				.where(
					and(eq(order.id, input.id), eq(order.userId, ctx.session.user.id))
				)
				.limit(1);

			return orderData[0] || null;
		}),

	getOrderDetails: protectedProcedure
		.input(z.object({ orderId: z.string() }))
		.query(async ({ ctx, input }) => {
			const orderData = await db
				.select()
				.from(order)
				.where(
					and(eq(order.id, input.orderId), eq(order.userId, ctx.session.user.id))
				)
				.limit(1);

			if (!orderData.length) return null;

			const items = await db
				.select({
					orderItem: orderItem,
					dish: dish,
				})
				.from(orderItem)
				.innerJoin(dish, eq(orderItem.dishId, dish.id))
				.where(eq(orderItem.orderId, input.orderId));

			// Get restaurant info
			let restaurantInfo = null;
			if (orderData[0].restaurantId) {
				const restaurantData = await db
					.select()
					.from(restaurant)
					.where(eq(restaurant.id, orderData[0].restaurantId))
					.limit(1);
				restaurantInfo = restaurantData[0] || null;
			}

			return {
				...orderData[0],
				restaurant: restaurantInfo,
				items: items.map((i) => ({
					...i.orderItem,
					dish: i.dish,
				})),
			};
		}),

	createOrder: protectedProcedure
		.input(
			z.object({
				restaurantId: z.string().optional(),
				items: z.array(
					z.object({
						dishId: z.string(),
						quantity: z.number().positive(),
						priceAtTime: z.string(),
					})
				),
				totalAmount: z.string(),
				serviceCharge: z.string().optional(),
				tax: z.string().optional(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			const orderId = `ORD-${Date.now()}`;

			const newOrder = await db
				.insert(order)
				.values({
					id: `order_${ctx.session.user.id}_${Date.now()}`,
					orderId,
					userId: ctx.session.user.id,
					restaurantId: input.restaurantId,
					totalAmount: input.totalAmount,
					serviceCharge: input.serviceCharge || "0",
					tax: input.tax || "0",
					status: "pending",
				})
				.returning();

			// Add order items
			const orderItems = await db
				.insert(orderItem)
				.values(
					input.items.map((item) => ({
						id: `order_item_${newOrder[0].id}_${item.dishId}`,
						orderId: newOrder[0].id,
						dishId: item.dishId,
						quantity: item.quantity,
						priceAtTime: item.priceAtTime,
					}))
				)
				.returning();

			return {
				order: newOrder[0],
				items: orderItems,
			};
		}),

	createOrderFromCart: protectedProcedure.mutation(async ({ ctx }) => {
		// Get cart with items
		const userCart = await db
			.select()
			.from(cart)
			.where(eq(cart.userId, ctx.session.user.id))
			.limit(1);

		if (!userCart.length) {
			throw new Error("No cart found");
		}

		const cartItems = await db
			.select({
				cartItem: cartItem,
				dish: dish,
			})
			.from(cartItem)
			.innerJoin(dish, eq(cartItem.dishId, dish.id))
			.where(eq(cartItem.cartId, userCart[0].id));

		if (!cartItems.length) {
			throw new Error("Cart is empty");
		}

		// Calculate totals
		const subtotal = cartItems.reduce((sum, item) => {
			return sum + parseFloat(item.dish.price as string) * item.cartItem.quantity;
		}, 0);
		const serviceCharge = subtotal * 0.05;
		const tax = subtotal * 0.1;
		const totalAmount = subtotal + serviceCharge + tax;

		const orderId = `ORD-${Date.now()}`;

		// Create order
		const newOrder = await db
			.insert(order)
			.values({
				id: `order_${ctx.session.user.id}_${Date.now()}`,
				orderId,
				userId: ctx.session.user.id,
				restaurantId: userCart[0].restaurantId,
				totalAmount: totalAmount.toFixed(2),
				serviceCharge: serviceCharge.toFixed(2),
				tax: tax.toFixed(2),
				status: "pending",
			})
			.returning();

		// Add order items
		await db.insert(orderItem).values(
			cartItems.map((item) => ({
				id: `order_item_${newOrder[0].id}_${item.dish.id}_${Date.now()}`,
				orderId: newOrder[0].id,
				dishId: item.dish.id,
				quantity: item.cartItem.quantity,
				priceAtTime: item.dish.price,
			}))
		);

		// Clear cart
		await db.delete(cartItem).where(eq(cartItem.cartId, userCart[0].id));
		await db
			.update(cart)
			.set({ restaurantId: null })
			.where(eq(cart.id, userCart[0].id));

		return newOrder[0];
	}),

	updateOrderStatus: protectedProcedure
		.input(
			z.object({
				orderId: z.string(),
				status: z.enum([
					"pending",
					"confirmed",
					"preparing",
					"out_for_delivery",
					"delivered",
					"cancelled",
				]),
			})
		)
		.mutation(async ({ ctx, input }) => {
			const updatedOrder = await db
				.update(order)
				.set({
					status: input.status,
					updatedAt: new Date(),
				})
				.where(
					and(eq(order.id, input.orderId), eq(order.userId, ctx.session.user.id))
				)
				.returning();

			return updatedOrder[0] || null;
		}),

	// ============== REVIEWS ==============
	getReviewsByDish: publicProcedure
		.input(z.object({ dishId: z.string() }))
		.query(async ({ input }) => {
			const reviews = await db
				.select()
				.from(review)
				.where(eq(review.dishId, input.dishId))
				.orderBy(desc(review.createdAt));

			return reviews;
		}),

	getReviewsByRestaurant: publicProcedure
		.input(z.object({ restaurantId: z.string() }))
		.query(async ({ input }) => {
			const reviews = await db
				.select()
				.from(review)
				.where(eq(review.restaurantId, input.restaurantId))
				.orderBy(desc(review.createdAt));

			return reviews;
		}),

	createReview: protectedProcedure
		.input(createReviewSchema)
		.mutation(async ({ ctx, input }) => {
			const newReview = await db
				.insert(review)
				.values({
					id: `review_${ctx.session.user.id}_${Date.now()}`,
					userId: ctx.session.user.id,
					dishId: input.dishId,
					restaurantId: input.restaurantId,
					orderId: input.orderId,
					rating: input.rating.toString(),
					title: input.title,
					comment: input.comment,
					isVerified: !!input.orderId,
				})
				.returning();

			return newReview[0];
		}),

	// ============== ADDRESSES ==============
	getUserAddresses: protectedProcedure.query(async ({ ctx }) => {
		const addresses = await db
			.select()
			.from(address)
			.where(eq(address.userId, ctx.session.user.id))
			.orderBy(desc(address.isDefault));

		return addresses;
	}),

	createAddress: protectedProcedure
		.input(createAddressSchema)
		.mutation(async ({ ctx, input }) => {
			// If this is default, unset other defaults
			if (input.isDefault) {
				await db
					.update(address)
					.set({ isDefault: false })
					.where(eq(address.userId, ctx.session.user.id));
			}

			const newAddress = await db
				.insert(address)
				.values({
					id: `addr_${ctx.session.user.id}_${Date.now()}`,
					userId: ctx.session.user.id,
					label: input.label,
					fullAddress: input.fullAddress,
					apartment: input.apartment,
					landmark: input.landmark,
					latitude: input.latitude,
					longitude: input.longitude,
					isDefault: input.isDefault,
				})
				.returning();

			return newAddress[0];
		}),

	deleteAddress: protectedProcedure
		.input(z.object({ addressId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await db
				.delete(address)
				.where(
					and(
						eq(address.id, input.addressId),
						eq(address.userId, ctx.session.user.id)
					)
				);
			return { success: true };
		}),

	updateAddress: protectedProcedure
		.input(
			z.object({
				addressId: z.string(),
				label: z.string().optional(),
				fullAddress: z.string().optional(),
				apartment: z.string().optional(),
				landmark: z.string().optional(),
				latitude: z.string().optional(),
				longitude: z.string().optional(),
				isDefault: z.boolean().optional(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { addressId, ...updateData } = input;

			// If setting as default, unset other defaults first
			if (updateData.isDefault) {
				await db
					.update(address)
					.set({ isDefault: false })
					.where(eq(address.userId, ctx.session.user.id));
			}

			const updated = await db
				.update(address)
				.set(updateData)
				.where(
					and(
						eq(address.id, addressId),
						eq(address.userId, ctx.session.user.id)
					)
				)
				.returning();

			return updated[0];
		}),

	// ============== SEARCH ==============
	searchDishes: publicProcedure
		.input(z.object({ query: z.string() }))
		.query(async ({ input }) => {
			const searchTerm = `%${input.query.toLowerCase()}%`;
			const results = await db
				.select()
				.from(dish)
				.where(
					and(
						eq(dish.available, true),
						or(
							sql`LOWER(${dish.name}) LIKE ${searchTerm}`,
							sql`LOWER(${dish.description}) LIKE ${searchTerm}`
						)
					)
				)
				.limit(20);

			return results;
		}),

	searchRestaurants: publicProcedure
		.input(z.object({ query: z.string() }))
		.query(async ({ input }) => {
			const searchTerm = `%${input.query.toLowerCase()}%`;
			const results = await db
				.select()
				.from(restaurant)
				.where(
					and(
						eq(restaurant.isOpen, true),
						or(
							sql`LOWER(${restaurant.name}) LIKE ${searchTerm}`,
							sql`LOWER(${restaurant.type}) LIKE ${searchTerm}`,
							sql`LOWER(${restaurant.description}) LIKE ${searchTerm}`
						)
					)
				)
				.limit(20);

			return results;
		}),

	globalSearch: publicProcedure
		.input(z.object({ query: z.string() }))
		.query(async ({ input }) => {
			const searchTerm = `%${input.query.toLowerCase()}%`;

			const [dishes, restaurants] = await Promise.all([
				db
					.select()
					.from(dish)
					.where(
						and(
							eq(dish.available, true),
							sql`LOWER(${dish.name}) LIKE ${searchTerm}`
						)
					)
					.limit(10),
				db
					.select()
					.from(restaurant)
					.where(
						and(
							eq(restaurant.isOpen, true),
							sql`LOWER(${restaurant.name}) LIKE ${searchTerm}`
						)
					)
					.limit(10),
			]);

			return { dishes, restaurants };
		}),

	// ============== DASHBOARD STATS ==============
	getDashboardStats: protectedProcedure.query(async ({ ctx }) => {
		const [ordersCount, favoritesCount, walletData] = await Promise.all([
			db
				.select({ count: sql<number>`count(*)` })
				.from(order)
				.where(eq(order.userId, ctx.session.user.id)),
			db
				.select({ count: sql<number>`count(*)` })
				.from(favorite)
				.where(eq(favorite.userId, ctx.session.user.id)),
			db
				.select()
				.from(wallet)
				.where(eq(wallet.userId, ctx.session.user.id))
				.limit(1),
		]);

		return {
			totalOrders: ordersCount[0]?.count || 0,
			totalFavorites: favoritesCount[0]?.count || 0,
			walletBalance: walletData[0]?.balance || "0",
		};
	}),

	// ============== CHECKOUT & PAYMENT ==============
	checkPolarConfig: publicProcedure.query(async () => {
		const polarAccessToken = process.env.POLAR_ACCESS_TOKEN;
		return {
			isConfigured: !!polarAccessToken,
		};
	}),

	initiateCheckout: protectedProcedure
		.input(
			z.object({
				deliveryAddressId: z.string().optional(),
				deliveryAddress: z.string().optional(),
				paymentMethod: z.enum(["polar", "wallet", "demo"]).default("demo"),
				promoCode: z.string().optional(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			// Get cart with items
			const userCart = await db
				.select()
				.from(cart)
				.where(eq(cart.userId, ctx.session.user.id))
				.limit(1);

			if (!userCart.length) {
				throw new Error("No cart found");
			}

			const cartItems = await db
				.select({
					cartItem: cartItem,
					dish: dish,
				})
				.from(cartItem)
				.innerJoin(dish, eq(cartItem.dishId, dish.id))
				.where(eq(cartItem.cartId, userCart[0].id));

			if (!cartItems.length) {
				throw new Error("Cart is empty");
			}

			// Calculate totals
			const subtotal = cartItems.reduce((sum, item) => {
				return sum + parseFloat(item.dish.price as string) * item.cartItem.quantity;
			}, 0);

			let discount = 0;
			if (input.promoCode) {
				const offer = await db
					.select()
					.from(specialOffer)
					.where(and(eq(specialOffer.code, input.promoCode.toUpperCase()), eq(specialOffer.active, true)))
					.limit(1);

				if (offer.length > 0 && offer[0].discount) {
					const discountVal = offer[0].discount;
					if (discountVal.includes('%')) {
						discount = subtotal * (parseFloat(discountVal) / 100);
					} else {
						discount = parseFloat(discountVal);
					}
				}
			}

			const deliveryFee = subtotal > 50 ? 0 : 4.99;
			const tax = (subtotal - discount) * 0.1;
			const totalAmount = subtotal - discount + deliveryFee + tax;

			// Check if Polar is configured
			const polarAccessToken = process.env.POLAR_ACCESS_TOKEN;

			if (input.paymentMethod === "polar" && polarAccessToken) {
				// Create Polar checkout session (placeholder for actual integration)
				// In real implementation, you would use Polar SDK here
				return {
					paymentMethod: "polar",
					checkoutUrl: null, // Would be Polar checkout URL
					sessionId: `polar_${Date.now()}`,
					amount: totalAmount,
					requiresRedirect: true,
				};
			}

			if (input.paymentMethod === "wallet") {
				// Check wallet balance
				const walletData = await db
					.select()
					.from(wallet)
					.where(eq(wallet.userId, ctx.session.user.id))
					.limit(1);

				const balance = parseFloat(walletData[0]?.balance as string || "0");
				if (balance < totalAmount) {
					throw new Error("Insufficient wallet balance");
				}

				return {
					paymentMethod: "wallet",
					checkoutUrl: null,
					sessionId: `wallet_${Date.now()}`,
					amount: totalAmount,
					requiresRedirect: false,
				};
			}

			// Demo payment mode (no Polar configured or demo selected)
			return {
				paymentMethod: "demo",
				checkoutUrl: null,
				sessionId: `demo_${Date.now()}`,
				amount: totalAmount,
				subtotal,
				discount,
				deliveryFee,
				tax,
				requiresRedirect: false,
				message: "Demo mode - payment will be simulated",
			};
		}),

	completeCheckout: protectedProcedure
		.input(
			z.object({
				sessionId: z.string(),
				paymentMethod: z.enum(["polar", "wallet", "demo"]),
				deliveryAddress: z.string().optional(),
				deliveryInstructions: z.string().optional(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			// Get cart with items
			const userCart = await db
				.select()
				.from(cart)
				.where(eq(cart.userId, ctx.session.user.id))
				.limit(1);

			if (!userCart.length) {
				throw new Error("No cart found");
			}

			const cartItems = await db
				.select({
					cartItem: cartItem,
					dish: dish,
				})
				.from(cartItem)
				.innerJoin(dish, eq(cartItem.dishId, dish.id))
				.where(eq(cartItem.cartId, userCart[0].id));

			if (!cartItems.length) {
				throw new Error("Cart is empty");
			}

			// Calculate totals
			const subtotal = cartItems.reduce((sum, item) => {
				return sum + parseFloat(item.dish.price as string) * item.cartItem.quantity;
			}, 0);
			const deliveryFee = subtotal > 50 ? 0 : 4.99;
			const tax = subtotal * 0.1;
			const totalAmount = subtotal + deliveryFee + tax;

			// Process payment based on method
			if (input.paymentMethod === "wallet") {
				const walletData = await db
					.select()
					.from(wallet)
					.where(eq(wallet.userId, ctx.session.user.id))
					.limit(1);

				const balance = parseFloat(walletData[0]?.balance as string || "0");
				if (balance < totalAmount) {
					throw new Error("Insufficient wallet balance");
				}

				// Deduct from wallet
				await db
					.update(wallet)
					.set({ balance: (balance - totalAmount).toFixed(2) })
					.where(eq(wallet.userId, ctx.session.user.id));
			}

			// For demo and polar modes, we assume payment is successful
			const orderId = `ORD-${Date.now()}`;
			const estimatedDelivery = new Date(Date.now() + 45 * 60 * 1000); // 45 minutes from now

			// Create order
			const newOrder = await db
				.insert(order)
				.values({
					id: `order_${ctx.session.user.id}_${Date.now()}`,
					orderId,
					userId: ctx.session.user.id,
					restaurantId: userCart[0].restaurantId,
					totalAmount: totalAmount.toFixed(2),
					serviceCharge: deliveryFee.toFixed(2),
					tax: tax.toFixed(2),
					status: "confirmed",
					deliveryAddress: input.deliveryAddress,
					deliveryInstructions: input.deliveryInstructions,
					paymentMethod: input.paymentMethod,
					paymentStatus: "paid",
					estimatedDelivery: estimatedDelivery,
				})
				.returning();

			// Add order items
			await db.insert(orderItem).values(
				cartItems.map((item) => ({
					id: `order_item_${newOrder[0].id}_${item.dish.id}_${Date.now()}`,
					orderId: newOrder[0].id,
					dishId: item.dish.id,
					quantity: item.cartItem.quantity,
					priceAtTime: item.dish.price,
				}))
			);

			// Clear cart
			await db.delete(cartItem).where(eq(cartItem.cartId, userCart[0].id));
			await db
				.update(cart)
				.set({ restaurantId: null })
				.where(eq(cart.id, userCart[0].id));

			return {
				success: true,
				order: newOrder[0],
				orderId,
				estimatedDelivery: estimatedDelivery.toISOString(),
				totalAmount,
				paymentMethod: input.paymentMethod,
			};
		}),

	getOrderTracking: protectedProcedure
		.input(z.object({ orderId: z.string() }))
		.query(async ({ ctx, input }) => {
			const orderData = await db
				.select()
				.from(order)
				.where(
					and(eq(order.orderId, input.orderId), eq(order.userId, ctx.session.user.id))
				)
				.limit(1);

			if (!orderData.length) {
				throw new Error("Order not found");
			}

			const items = await db
				.select({
					orderItem: orderItem,
					dish: dish,
				})
				.from(orderItem)
				.innerJoin(dish, eq(orderItem.dishId, dish.id))
				.where(eq(orderItem.orderId, orderData[0].id));

			const restaurantData = orderData[0].restaurantId
				? await db
					.select()
					.from(restaurant)
					.where(eq(restaurant.id, orderData[0].restaurantId))
					.limit(1)
				: [];

			// Simulate delivery progress based on time
			const createdAt = new Date(orderData[0].createdAt).getTime();
			const now = Date.now();
			const elapsed = (now - createdAt) / 1000 / 60; // minutes

			let currentStatus = orderData[0].status;
			let progress = 0;
			let statusMessage = "";
			let driverName = "Alex M.";
			let driverPhone = "+1 (555) 123-4567";

			if (currentStatus !== "delivered" && currentStatus !== "cancelled") {
				if (elapsed < 5) {
					currentStatus = "confirmed";
					progress = 20;
					statusMessage = "Order confirmed! Restaurant is preparing your food.";
				} else if (elapsed < 15) {
					currentStatus = "preparing";
					progress = 40;
					statusMessage = "Chef is cooking your delicious meal!";
				} else if (elapsed < 25) {
					currentStatus = "ready";
					progress = 60;
					statusMessage = "Food is ready! Driver is picking up your order.";
				} else if (elapsed < 40) {
					currentStatus = "out_for_delivery";
					progress = 80;
					statusMessage = "Driver is on the way with your order!";
				} else {
					currentStatus = "delivered";
					progress = 100;
					statusMessage = "Order delivered! Enjoy your meal!";

					// Update order status in DB
					await db
						.update(order)
						.set({ status: "delivered" })
						.where(eq(order.id, orderData[0].id));
				}
			} else if (currentStatus === "delivered") {
				progress = 100;
				statusMessage = "Order delivered! Enjoy your meal!";
			}

			return {
				order: {
					...orderData[0],
					status: currentStatus,
				},
				items: items.map((i) => ({
					...i.orderItem,
					dish: i.dish,
				})),
				restaurant: restaurantData[0] || null,
				tracking: {
					progress,
					statusMessage,
					currentStatus,
					driver: currentStatus === "out_for_delivery" || currentStatus === "delivered" ? {
						name: driverName,
						phone: driverPhone,
						image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
					} : null,
					estimatedDelivery: orderData[0].estimatedDelivery,
					timeline: [
						{ status: "confirmed", label: "Order Confirmed", completed: progress >= 20 },
						{ status: "preparing", label: "Preparing Food", completed: progress >= 40 },
						{ status: "ready", label: "Ready for Pickup", completed: progress >= 60 },
						{ status: "out_for_delivery", label: "Out for Delivery", completed: progress >= 80 },
						{ status: "delivered", label: "Delivered", completed: progress >= 100 },
					],
				},
			};
		}),
	// ============== AI CHAT ==============
	chatWithAI: protectedProcedure
		.input(z.object({ message: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const apiKey = process.env.GEMINI_API_KEY;
			if (!apiKey) {
				// Fallback response if no API key is set
				return { message: "I'm sorry, I can't connect to my brain right now. Please check if the GEMINI_API_KEY is set." };
			}

			// Fetch context data
			const [userProfile, orders, userCart] = await Promise.all([
				db.select().from(user).where(eq(user.id, ctx.session.user.id)).limit(1),
				db.select().from(order).where(eq(order.userId, ctx.session.user.id)).orderBy(desc(order.createdAt)).limit(5),
				db.select().from(cart).where(eq(cart.userId, ctx.session.user.id)).limit(1),
			]);

			// Get cart items if cart exists
			let cartItemsList: any[] = [];
			if (userCart.length > 0) {
				cartItemsList = await db
					.select({
						quantity: cartItem.quantity,
						dishName: dish.name,
						price: dish.price
					})
					.from(cartItem)
					.innerJoin(dish, eq(cartItem.dishId, dish.id))
					.where(eq(cartItem.cartId, userCart[0].id));
			}

			const genAI = new GoogleGenerativeAI(apiKey);
			const model = genAI.getGenerativeModel({
				model: "gemini-1.5-flash",
				safetySettings: [
					{
						category: HarmCategory.HARM_CATEGORY_HARASSMENT,
						threshold: HarmBlockThreshold.BLOCK_NONE,
					},
					{
						category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
						threshold: HarmBlockThreshold.BLOCK_NONE,
					},
					{
						category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
						threshold: HarmBlockThreshold.BLOCK_NONE,
					},
					{
						category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
						threshold: HarmBlockThreshold.BLOCK_NONE,
					},
				],
			});

			const contextPrompt = `
				You are a helpful AI assistant for a food delivery app called Tomato.
				User Name: ${userProfile[0]?.firstName || "User"}
				
				Recent Orders:
				${orders.length > 0 ? orders.map(o => `- Order #${o.orderId} (${o.status}): $${o.totalAmount}`).join("\n") : "No recent orders"}
				
				Current Cart:
				${cartItemsList.length > 0 ? cartItemsList.map(i => `- ${i.quantity}x ${i.dishName} ($${i.price})`).join("\n") : "Empty"}
				
				User Message: ${input.message}
				
				Provide a helpful, friendly, and concise response. If asking about orders, refer to the specific details above. Do not hallucinate orders that don't exist.
			`;

			try {
				const result = await model.generateContent(contextPrompt);
				const response = result.response;
				return { message: response.text() };
			} catch (error) {
				console.error("Gemini API Error:", error);
				return { message: "I'm having trouble thinking right now. Please try again later." };
			}
		}),
});

export type AppRouter = typeof appRouter;
