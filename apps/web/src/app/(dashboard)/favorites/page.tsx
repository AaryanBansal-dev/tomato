"use client";
import React from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { DishCard, SkeletonLoader } from "@/components/dashboard/shared";
import { Heart } from "lucide-react";

export default function FavoritesPage() {
	// Queries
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

	const favorites = favoritesQuery.data || [];

	if (favoritesQuery.isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">My Favorites</h2>
				<SkeletonLoader count={4} />
			</div>
		);
	}

	return (
		<div className="animate-fade-in">
			<div className="flex justify-between items-center mb-6">
				<div>
					<h2 className="text-2xl font-bold text-gray-800">My Favorites</h2>
					<p className="text-gray-500 text-sm">{favorites.length} items saved</p>
				</div>
			</div>
			
			{favorites.length > 0 ? (
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
					{favorites.map((fav: any) => (
						<DishCard
							key={fav.id}
							dish={fav.dish}
							onAdd={() => handleAddToCart(fav.dish.id)}
							onFavorite={() => handleToggleFavorite(fav.dish.id)}
							isFavorited={true}
						/>
					))}
				</div>
			) : (
				<div className="bg-white p-12 rounded-2xl text-center">
					<div className="w-20 h-20 mx-auto mb-4 bg-red-50 rounded-full flex items-center justify-center">
						<Heart size={40} className="text-red-300" />
					</div>
					<h3 className="text-lg font-bold text-gray-800 mb-2">No favorites yet</h3>
					<p className="text-gray-500 text-sm mb-4">
						Start adding dishes to your favorites by clicking the heart icon!
					</p>
				</div>
			)}
		</div>
	);
}
