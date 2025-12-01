"use client";
import React, { useState } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { DishCard, SkeletonLoader } from "@/components/dashboard/shared";
import {
	Heart,
	Truck,
	Utensils,
	Gem,
	MapPin,
	Flame,
	Award,
	Leaf,
	Star,
	Clock,
	ChevronRight,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
	// Queries
	const dishesQuery = trpc.getDishes.useQuery();
	const restaurantsQuery = trpc.getRestaurants.useQuery();
	const categoriesQuery = trpc.getCategories.useQuery();
	const offersQuery = trpc.getSpecialOffers.useQuery();
	const trendingDishesQuery = trpc.getTrendingDishes.useQuery();
	const favoritesQuery = trpc.getUserFavorites.useQuery();
	const cartQuery = trpc.getCart.useQuery();

	// Mutations
	const addToCartMutation = trpc.addToCart.useMutation({
		onSuccess: () => {
			cartQuery.refetch();
			toast.success("Added to cart!");
		},
		onError: (error: any) => {
			toast.error("Failed to add to cart: " + error.message);
		},
	});

	const toggleFavoriteMutation = trpc.toggleFavorite.useMutation({
		onSuccess: (data) => {
			favoritesQuery.refetch();
			toast.success(data.action === "added" ? "Added to favorites!" : "Removed from favorites");
		},
		onError: (error: any) => {
			toast.error("Failed to update favorites: " + error.message);
		},
	});

	const handleAddToCart = (dishId: string) => {
		addToCartMutation.mutate({ dishId, quantity: 1 });
	};

	const handleToggleFavorite = (dishId: string) => {
		toggleFavoriteMutation.mutate({ dishId });
	};

	const favoriteDishIds = new Set(
		favoritesQuery.data?.map((fav: any) => fav.dish?.id).filter(Boolean) || []
	);

	const trendingDishes = trendingDishesQuery.data || [];
	const categoryIcons = [Heart, Truck, Utensils, Gem, MapPin, Flame, Award, Leaf];

	const isLoading = dishesQuery.isLoading || restaurantsQuery.isLoading;

	if (isLoading) {
		return (
			<div className="animate-fade-in">
				<div className="bg-gray-200 rounded-3xl h-48 md:h-64 mb-8 animate-pulse" />
				<SkeletonLoader count={8} />
			</div>
		);
	}

	return (
		<div className="animate-fade-in">
			{/* Banner */}
			<div className="relative w-full h-48 md:h-64 bg-gradient-to-r from-red-500 to-orange-400 rounded-3xl overflow-hidden mb-8 shadow-lg shadow-red-200">
				<div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-16 -mt-16"></div>
				<div className="absolute bottom-0 left-20 w-32 h-32 bg-yellow-300 opacity-20 rounded-full blur-2xl"></div>

				<div className="relative z-10 h-full flex items-center justify-between px-8 md:px-16">
					<div className="max-w-md text-white">
						<p className="text-red-100 font-medium mb-2">
							The best fast food in town
						</p>
						<h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
							Delicious Pizza
						</h2>
						<p className="text-red-50 text-sm mb-0 opacity-90 max-w-xs">
							Order from 60+ dishes across 12 restaurants. Fresh & fast delivery!
						</p>
					</div>
					<div className="hidden md:block relative">
						<div className="absolute inset-0 bg-black blur-2xl opacity-20 transform translate-y-4 translate-x-4 rounded-full"></div>
						<img
							src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80"
							alt="Pizza"
							className="w-64 h-64 object-cover rounded-full shadow-2xl transform rotate-12 hover:rotate-0 transition-transform duration-500 border-4 border-white/20"
						/>
					</div>
				</div>
			</div>

			{/* Categories */}
			<div className="mb-8">
				<div className="flex justify-between items-center mb-4">
					<h3 className="text-xl font-bold text-gray-800">Explore Category</h3>
					<Link
						href={"/food-order" as any}
						className="text-red-500 text-sm font-bold hover:underline"
					>
						See All ({categoriesQuery.data?.length || 0})
					</Link>
				</div>
				<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
					{categoriesQuery.data && categoriesQuery.data.length > 0 ? (
						categoriesQuery.data.slice(0, 7).map((cat: any, idx: number) => {
							const IconComponent = categoryIcons[idx % categoryIcons.length];
							return (
								<div
									key={cat.id}
									className={`flex flex-col items-center justify-center p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
										idx === 0
											? "bg-red-500 text-white shadow-lg shadow-red-200"
											: "bg-white text-gray-600 hover:bg-red-50 hover:scale-105"
									}`}
								>
									<div
										className={`p-3 rounded-full mb-2 flex items-center justify-center ${
											idx === 0
												? "bg-white text-red-500"
												: "bg-gray-100 text-gray-500"
										}`}
									>
										{cat.icon ? <span className="text-xl">{cat.icon}</span> : <IconComponent size={20} />}
									</div>
									<h4 className="font-bold text-sm mb-0.5 text-center">{cat.name}</h4>
									<p
										className={`text-xs text-center ${
											idx === 0 ? "text-red-100" : "text-gray-400"
										}`}
									>
										{cat.count || "50+ options"}
									</p>
								</div>
							);
						})
					) : (
						<p className="text-gray-500 col-span-full">No categories available</p>
					)}
				</div>
			</div>

			{/* Trending Dishes */}
			{trendingDishes && trendingDishes.length > 0 && (
				<div className="mb-8">
					<div className="flex justify-between items-center mb-4">
						<div className="flex items-center gap-2">
							<Flame size={24} className="text-orange-500" />
							<h3 className="text-xl font-bold text-gray-800">Trending Now</h3>
						</div>
						<Link href={"/food-order" as any} className="text-red-500 text-sm font-bold hover:underline flex items-center gap-1">
							View All <ChevronRight size={16} />
						</Link>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
						{trendingDishes.slice(0, 4).map((dish: any) => (
							<DishCard
								key={dish.id}
								dish={dish}
								onAdd={() => handleAddToCart(dish.id)}
								onFavorite={() => handleToggleFavorite(dish.id)}
								isFavorited={favoriteDishIds.has(dish.id)}
							/>
						))}
					</div>
				</div>
			)}

			{/* Special Offers */}
			{offersQuery.data && offersQuery.data.length > 0 && (
				<div className="mb-8">
					<div className="flex justify-between items-center mb-4">
						<h3 className="text-xl font-bold text-gray-800">Special Offers</h3>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{offersQuery.data.slice(0, 3).map((offer: any) => (
							<div
								key={offer.id}
								className="relative bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white overflow-hidden group hover:shadow-xl transition-shadow"
							>
								<div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
								<div className="relative z-10">
									<span className="text-3xl mb-2 block">{offer.badge || "🎉"}</span>
									<h4 className="font-bold text-lg mb-1">{offer.title}</h4>
									<p className="text-white/80 text-sm mb-3">{offer.description}</p>
									<div className="flex items-center justify-between">
										<span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
											{offer.code}
										</span>
										<span className="text-sm opacity-80">
											{offer.discount}% OFF
										</span>
									</div>
								</div>
							</div>
						))}
					</div>
				</div>
			)}

			{/* Featured Restaurants */}
			<div className="mb-8">
				<div className="flex justify-between items-center mb-4">
					<h3 className="text-xl font-bold text-gray-800">Featured Restaurants</h3>
					<Link href={"/food-order" as any} className="text-red-500 text-sm font-bold hover:underline">
						See All
					</Link>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{restaurantsQuery.data?.slice(0, 6).map((restaurant: any) => (
						<div
							key={restaurant.id}
							className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer"
						>
							<div className="relative h-40">
								<img
									src={restaurant.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400"}
									alt={restaurant.name}
									className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
								/>
								{restaurant.isFeatured && (
									<span className="absolute top-3 left-3 bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-bold">
										Featured
									</span>
								)}
							</div>
							<div className="p-4">
								<div className="flex justify-between items-start mb-2">
									<h4 className="font-bold text-gray-800">{restaurant.name}</h4>
									<div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full">
										<Star size={12} className="text-green-600 fill-green-600" />
										<span className="text-xs font-bold text-green-600">{restaurant.rating}</span>
									</div>
								</div>
								<p className="text-sm text-gray-500 mb-2">{restaurant.type}</p>
								<div className="flex items-center gap-4 text-xs text-gray-400">
									<span className="flex items-center gap-1">
										<Clock size={12} /> {restaurant.deliveryTime}
									</span>
									<span className="flex items-center gap-1">
										<MapPin size={12} /> {restaurant.distance} km
									</span>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* All Dishes */}
			<div>
				<div className="flex justify-between items-center mb-4">
					<h3 className="text-xl font-bold text-gray-800">Popular Dishes</h3>
					<Link href={"/food-order" as any} className="text-red-500 text-sm font-bold hover:underline">
						See All ({dishesQuery.data?.length || 0})
					</Link>
				</div>
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
					{dishesQuery.data?.slice(0, 8).map((dish: any) => (
						<DishCard
							key={dish.id}
							dish={dish}
							onAdd={() => handleAddToCart(dish.id)}
							onFavorite={() => handleToggleFavorite(dish.id)}
							isFavorited={favoriteDishIds.has(dish.id)}
						/>
					))}
				</div>
			</div>
		</div>
	);
}
