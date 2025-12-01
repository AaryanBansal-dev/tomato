"use client";
import React, { useState } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { SkeletonLoader } from "@/components/dashboard/shared";
import { 
	ShoppingCart, 
	Plus, 
	Minus, 
	Trash2, 
	ChevronRight,
	AlertCircle,
	UtensilsCrossed
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function CartPage() {
	const cartQuery = trpc.getCart.useQuery();
	
	const updateQuantityMutation = trpc.updateCartItem.useMutation({
		onSuccess: () => {
			cartQuery.refetch();
		},
		onError: (error: any) => {
			toast.error("Failed to update: " + error.message);
		},
	});
	
	const removeFromCartMutation = trpc.removeFromCart.useMutation({
		onSuccess: () => {
			cartQuery.refetch();
			toast.success("Item removed from cart");
		},
		onError: (error: any) => {
			toast.error("Failed to remove: " + error.message);
		},
	});
	
	const clearCartMutation = trpc.clearCart.useMutation({
		onSuccess: () => {
			cartQuery.refetch();
			toast.success("Cart cleared");
		},
		onError: (error: any) => {
			toast.error("Failed to clear cart: " + error.message);
		},
	});

	const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
		if (newQuantity < 1) {
			removeFromCartMutation.mutate({ cartItemId: itemId });
		} else {
			updateQuantityMutation.mutate({ cartItemId: itemId, quantity: newQuantity });
		}
	};

	const handleRemoveItem = (itemId: string) => {
		removeFromCartMutation.mutate({ cartItemId: itemId });
	};

	const handleClearCart = () => {
		clearCartMutation.mutate();
	};

	const cart = cartQuery.data;
	const cartItems = cart?.items || [];
	
	// Calculate totals
	const subtotal = cartItems.reduce((sum: number, item: any) => {
		return sum + (parseFloat(item.dish.discountedPrice || item.dish.price) * item.quantity);
	}, 0);
	const deliveryFee = subtotal > 0 ? 40 : 0;
	const tax = subtotal * 0.05;
	const total = subtotal + deliveryFee + tax;

	if (cartQuery.isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">My Cart</h2>
				<SkeletonLoader count={3} />
			</div>
		);
	}

	return (
		<div className="animate-fade-in">
			<div className="flex justify-between items-center mb-6">
				<div>
					<h2 className="text-2xl font-bold text-gray-800">My Cart</h2>
					<p className="text-gray-500 text-sm">
						{cartItems.length} {cartItems.length === 1 ? "item" : "items"}
					</p>
				</div>
				{cartItems.length > 0 && (
					<button
						onClick={handleClearCart}
						className="text-red-500 text-sm hover:text-red-600 flex items-center gap-1"
					>
						<Trash2 size={14} />
						Clear Cart
					</button>
				)}
			</div>
			
			{cartItems.length > 0 ? (
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Cart Items */}
					<div className="lg:col-span-2 space-y-4">
						{cart?.restaurant && (
							<div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
								<div className="flex items-center gap-3">
									<div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
										<UtensilsCrossed size={24} className="text-orange-500" />
									</div>
									<div>
										<h3 className="font-semibold text-gray-800">{cart.restaurant.name}</h3>
										<p className="text-xs text-gray-500">{cart.restaurant.address}</p>
									</div>
								</div>
							</div>
						)}
						
						{cartItems.map((item: any) => (
							<div
								key={item.id}
								className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4"
							>
								<div className="w-24 h-24 rounded-xl overflow-hidden relative flex-shrink-0">
									{item.dish.image ? (
										<Image
											src={item.dish.image}
											alt={item.dish.name}
											fill
											className="object-cover"
										/>
									) : (
										<div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
											<UtensilsCrossed size={32} className="text-orange-400" />
										</div>
									)}
								</div>
								<div className="flex-1 min-w-0">
									<div className="flex justify-between items-start">
										<div>
											<div className="flex items-center gap-2">
												<span className={`w-4 h-4 border-2 rounded-sm flex items-center justify-center ${item.dish.isVeg ? "border-green-500" : "border-red-500"}`}>
													<span className={`w-2 h-2 rounded-full ${item.dish.isVeg ? "bg-green-500" : "bg-red-500"}`} />
												</span>
												<h4 className="font-semibold text-gray-800 truncate">{item.dish.name}</h4>
											</div>
											{item.dish.description && (
												<p className="text-gray-500 text-xs mt-1 line-clamp-2">{item.dish.description}</p>
											)}
										</div>
										<button
											onClick={() => handleRemoveItem(item.id)}
											className="text-gray-400 hover:text-red-500 p-1"
										>
											<Trash2 size={16} />
										</button>
									</div>
									<div className="flex justify-between items-center mt-3">
										<div className="flex items-center gap-2">
											<span className="font-bold text-gray-800">
												₹{parseFloat(item.dish.discountedPrice || item.dish.price).toFixed(0)}
											</span>
											{item.dish.discountedPrice && (
												<span className="text-xs text-gray-400 line-through">
													₹{parseFloat(item.dish.price).toFixed(0)}
												</span>
											)}
										</div>
										<div className="flex items-center gap-2">
											<button
												onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
												className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50"
											>
												<Minus size={14} />
											</button>
											<span className="w-8 text-center font-semibold">{item.quantity}</span>
											<button
												onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
												className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600"
											>
												<Plus size={14} />
											</button>
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
					
					{/* Order Summary */}
					<div className="lg:col-span-1">
						<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-4">
							<h3 className="font-bold text-gray-800 mb-4">Order Summary</h3>
							
							<div className="space-y-3 text-sm">
								<div className="flex justify-between text-gray-600">
									<span>Subtotal</span>
									<span>₹{subtotal.toFixed(2)}</span>
								</div>
								<div className="flex justify-between text-gray-600">
									<span>Delivery Fee</span>
									<span>₹{deliveryFee.toFixed(2)}</span>
								</div>
								<div className="flex justify-between text-gray-600">
									<span>Tax (5%)</span>
									<span>₹{tax.toFixed(2)}</span>
								</div>
								<div className="border-t pt-3 flex justify-between font-bold text-gray-800">
									<span>Total</span>
									<span>₹{total.toFixed(2)}</span>
								</div>
							</div>
							
							<Link href={"/checkout" as any}>
								<button className="w-full mt-6 bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2">
									Proceed to Checkout
									<ChevronRight size={18} />
								</button>
							</Link>
							
							<p className="text-xs text-gray-400 text-center mt-3">
								Free delivery on orders above ₹500
							</p>
						</div>
					</div>
				</div>
			) : (
				<div className="bg-white p-12 rounded-2xl text-center">
					<div className="w-20 h-20 mx-auto mb-4 bg-orange-50 rounded-full flex items-center justify-center">
						<ShoppingCart size={40} className="text-orange-300" />
					</div>
					<h3 className="text-lg font-bold text-gray-800 mb-2">Your cart is empty</h3>
					<p className="text-gray-500 text-sm mb-6">
						Looks like you haven't added anything to your cart yet
					</p>
					<Link href={"/food-order" as any}>
						<button className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
							Browse Menu
						</button>
					</Link>
				</div>
			)}
		</div>
	);
}
