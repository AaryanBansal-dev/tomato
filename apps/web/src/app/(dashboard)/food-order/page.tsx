"use client";
import React, { useState } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { DishCard, SkeletonLoader } from "@/components/dashboard/shared";
import { Leaf } from "lucide-react";

export default function FoodOrderPage() {
	const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
	const [filterVeg, setFilterVeg] = useState(false);
	const [sortBy, setSortBy] = useState<string>("popular");

	// Queries
	const dishesQuery = trpc.getDishes.useQuery();
	const categoriesQuery = trpc.getCategories.useQuery();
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

	const dishes = dishesQuery.data || [];
	const categories = categoriesQuery.data || [];

	const filteredDishes = dishes.filter((dish: any) => {
		if (selectedCategory && dish.categoryId !== selectedCategory) return false;
		if (filterVeg && !dish.isVeg) return false;
		return true;
	}).sort((a: any, b: any) => {
		if (sortBy === "price_low") return parseFloat(a.price) - parseFloat(b.price);
		if (sortBy === "price_high") return parseFloat(b.price) - parseFloat(a.price);
		if (sortBy === "rating") return parseFloat(b.rating || "0") - parseFloat(a.rating || "0");
		return 0;
	});

	const categoryTabs = [
		{ id: null, name: "All" },
		...(categories.slice(0, 8).map((c: any) => ({ id: c.id, name: c.name })) || []),
	];

	if (dishesQuery.isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">Food Order</h2>
				<SkeletonLoader count={8} />
			</div>
		);
	}

	return (
		<div className="animate-fade-in space-y-6">
			<div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
				<div>
					<h2 className="text-2xl font-bold text-gray-800 mb-1">Food Order</h2>
					<p className="text-gray-500 text-sm">
						{filteredDishes.length} dishes available
					</p>
				</div>
				<div className="flex gap-2">
					<button 
						onClick={() => setFilterVeg(!filterVeg)}
						className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
							filterVeg 
								? "bg-green-500 text-white shadow-lg shadow-green-200" 
								: "bg-white text-gray-600 hover:text-green-500 shadow-sm"
						}`}
					>
						<Leaf size={16} /> Veg Only
					</button>
					<select
						value={sortBy}
						onChange={(e) => setSortBy(e.target.value)}
						className="bg-white px-4 py-2 rounded-lg shadow-sm text-gray-600 font-medium text-sm outline-none cursor-pointer"
					>
						<option value="popular">Most Popular</option>
						<option value="rating">Highest Rated</option>
						<option value="price_low">Price: Low to High</option>
						<option value="price_high">Price: High to Low</option>
					</select>
				</div>
			</div>

			{/* Category Tabs */}
			<div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
				{categoryTabs.map((tab) => (
					<button
						key={tab.id || "all"}
						onClick={() => setSelectedCategory(tab.id)}
						className={`px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-bold transition-all ${
							selectedCategory === tab.id
								? "bg-red-500 text-white shadow-lg shadow-red-200"
								: "bg-white text-gray-500 hover:bg-gray-50"
						}`}
					>
						{tab.name}
					</button>
				))}
			</div>

			{filteredDishes.length > 0 ? (
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
					{filteredDishes.map((dish: any) => (
						<DishCard 
							key={dish.id} 
							dish={dish}
							onAdd={() => handleAddToCart(dish.id)}
							onFavorite={() => handleToggleFavorite(dish.id)}
							isFavorited={favoriteDishIds.has(dish.id)}
						/>
					))}
				</div>
			) : (
				<div className="text-center py-12">
					<p className="text-gray-500">No dishes found matching your criteria</p>
					<button 
						onClick={() => { setSelectedCategory(null); setFilterVeg(false); }}
						className="mt-4 text-red-500 font-medium hover:underline"
					>
						Clear filters
					</button>
				</div>
			)}
		</div>
	);
}
