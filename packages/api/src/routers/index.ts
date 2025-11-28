import { protectedProcedure, publicProcedure, router } from "../index";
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
} from "@tomato/db";
import { eq, desc, and } from "drizzle-orm";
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

	// ============== CATEGORIES ==============
	getCategories: publicProcedure.query(async () => {
		const categories = await db.select().from(category);
		return categories;
	}),

	// ============== RESTAURANTS ==============
	getRestaurants: publicProcedure.query(async () => {
		const restaurants = await db.select().from(restaurant);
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

	// ============== DISHES ==============
	getDishes: publicProcedure.query(async () => {
		const dishes = await db.select().from(dish);
		return dishes;
	}),

	getPopularDishes: publicProcedure
		.input(z.object({ limit: z.number().default(8) }).optional())
		.query(async ({ input }) => {
			const dishes = await db
				.select()
				.from(dish)
				.where(eq(dish.available, true))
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

	// ============== SPECIAL OFFERS ==============
	getSpecialOffers: publicProcedure.query(async () => {
		const offers = await db
			.select()
			.from(specialOffer)
			.where(eq(specialOffer.active, true));

		return offers;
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
				.select()
				.from(orderItem)
				.where(eq(orderItem.orderId, input.orderId));

			return {
				...orderData[0],
				items,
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

	// ============== SEARCH ==============
	searchDishes: publicProcedure
		.input(z.object({ query: z.string() }))
		.query(async ({ input }) => {
			// Simple search implementation - can be enhanced with full-text search
			const results = await db
				.select()
				.from(dish)
				.where(eq(dish.available, true));

			return results.filter((d) =>
				d.name.toLowerCase().includes(input.query.toLowerCase())
			);
		}),
});

export type AppRouter = typeof appRouter;
