"use client";
import React, { useState } from "react";
import {
	Star,
	Clock,
	Plus,
	Minus,
	Heart,
	Check,
	Leaf,
	Trash2,
	ShoppingCart,
	X,
	ChevronRight,
	CreditCard,
	BellRing,
	Loader,
	MapPin,
	Tag,
	Wallet,
	Package,
	ChefHat,
	CircleCheck,
	CircleDot,
	Phone,
	Navigation,
	Receipt,
	Grid,
} from "lucide-react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";

// Loading skeleton component
export const SkeletonLoader = ({ count = 4 }: { count?: number }) => (
	<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
		{Array.from({ length: count }).map((_, i) => (
			<div
				key={i}
				className="bg-white p-4 rounded-2xl shadow-sm animate-pulse h-64"
			>
				<div className="w-full h-40 bg-gray-200 rounded-xl mb-3"></div>
				<div className="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
				<div className="h-4 bg-gray-200 rounded w-1/2"></div>
			</div>
		))}
	</div>
);

// Error component
export const ErrorComponent = ({ error }: { error: Error | null }) => (
	<div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
		Error loading data: {error?.message}
	</div>
);

// Dish Card Component
interface DishCardProps {
	dish: any;
	onAdd?: () => void;
	onFavorite?: () => void;
	isFavorited?: boolean;
}

export const DishCard = ({ dish, onAdd, onFavorite, isFavorited = false }: DishCardProps) => {
	const [isAdded, setIsAdded] = useState(false);
	const [isFav, setIsFav] = useState(isFavorited);

	const handleAdd = () => {
		setIsAdded(true);
		onAdd?.();
		setTimeout(() => setIsAdded(false), 1500);
	};

	const handleFavorite = () => {
		setIsFav(!isFav);
		onFavorite?.();
	};

	return (
		<div className="bg-white rounded-2xl shadow-sm overflow-hidden group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
			<div className="relative">
				<img
					src={dish.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"}
					alt={dish.name}
					className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
				/>
				{dish.isVeg && (
					<span className="absolute top-3 left-3 bg-green-500 text-white text-[10px] px-2 py-1 rounded-full font-bold flex items-center gap-1">
						<Leaf size={10} /> VEG
					</span>
				)}
				{dish.discount && (
					<span className="absolute top-3 right-3 bg-red-500 text-white text-[10px] px-2 py-1 rounded-full font-bold">
						{dish.discount}% OFF
					</span>
				)}
				<button
					onClick={handleFavorite}
					className={`absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
						isFav
							? "bg-red-500 text-white"
							: "bg-white/90 text-gray-400 hover:text-red-500"
					}`}
				>
					<Heart size={16} fill={isFav ? "currentColor" : "none"} />
				</button>
			</div>
			<div className="p-4">
				<div className="flex justify-between items-start mb-2">
					<h4 className="font-bold text-gray-800 text-sm leading-tight flex-1 pr-2">
						{dish.name}
					</h4>
					<div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full shrink-0">
						<Star size={12} className="text-green-600 fill-green-600" />
						<span className="text-xs font-bold text-green-600">{dish.rating || "4.5"}</span>
					</div>
				</div>
				<p className="text-xs text-gray-400 mb-3 line-clamp-1">
					{dish.description || dish.restaurant?.name || "Delicious dish"}
				</p>
				<div className="flex justify-between items-center">
					<div>
						<span className="text-lg font-bold text-gray-800">
							${parseFloat(dish.price).toFixed(2)}
						</span>
						{dish.originalPrice && (
							<span className="text-xs text-gray-400 line-through ml-1">
								${parseFloat(dish.originalPrice).toFixed(2)}
							</span>
						)}
					</div>
					<button
						onClick={handleAdd}
						disabled={isAdded}
						className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
							isAdded
								? "bg-green-500 text-white scale-110"
								: "bg-red-500 text-white hover:bg-red-600 hover:scale-110"
						}`}
					>
						{isAdded ? <Check size={16} strokeWidth={3} /> : <Plus size={16} />}
					</button>
				</div>
			</div>
		</div>
	);
};

// Placeholder View
export const PlaceholderView = ({ title }: { title: string }) => (
	<div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
		<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 mb-6">
			<Grid size={40} />
		</div>
		<h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
		<p className="text-gray-400 max-w-sm">
			This page is currently under construction. Please check back later for
			updates!
		</p>
	</div>
);

// Cart View Component
export const CartView = ({
	cartItems,
	isLoading,
	onUpdateQuantity,
	onRemoveItem,
	onClearCart,
	onCheckout,
}: {
	cartItems: any[];
	isLoading: boolean;
	onUpdateQuantity: (itemId: string, quantity: number) => void;
	onRemoveItem: (itemId: string) => void;
	onClearCart: () => void;
	onCheckout: () => void;
}) => {
	const subtotal = cartItems?.reduce((sum, item) => {
		const price = parseFloat(item.dish?.price || "0");
		return sum + price * item.quantity;
	}, 0) || 0;
	
	const tax = subtotal * 0.1;
	const deliveryFee = subtotal > 50 ? 0 : 4.99;
	const total = subtotal + tax + deliveryFee;

	if (isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">My Cart</h2>
				<div className="space-y-4">
					{[1, 2, 3].map((i) => (
						<div key={i} className="bg-white p-4 rounded-2xl animate-pulse">
							<div className="flex gap-4">
								<div className="w-24 h-24 bg-gray-200 rounded-xl" />
								<div className="flex-1">
									<div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
									<div className="h-4 bg-gray-200 rounded w-1/4" />
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="animate-fade-in">
			<div className="flex justify-between items-center mb-6">
				<div>
					<h2 className="text-2xl font-bold text-gray-800">My Cart</h2>
					<p className="text-gray-500 text-sm">{cartItems?.length || 0} items</p>
				</div>
				{cartItems && cartItems.length > 0 && (
					<button
						onClick={onClearCart}
						className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-1"
					>
						<Trash2 size={16} /> Clear Cart
					</button>
				)}
			</div>

			{cartItems && cartItems.length > 0 ? (
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Cart Items */}
					<div className="lg:col-span-2 space-y-4">
						{cartItems.map((item) => (
							<div
								key={item.id}
								className="bg-white p-4 rounded-2xl shadow-sm flex gap-4 group"
							>
								<img
									src={item.dish?.image || "https://via.placeholder.com/100"}
									alt={item.dish?.name}
									className="w-24 h-24 rounded-xl object-cover"
								/>
								<div className="flex-1">
									<div className="flex justify-between items-start">
										<div>
											<h4 className="font-bold text-gray-800">{item.dish?.name}</h4>
											<p className="text-sm text-gray-500">{item.dish?.restaurant?.name}</p>
										</div>
										<button
											onClick={() => onRemoveItem(item.id)}
											className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
										>
											<X size={18} />
										</button>
									</div>
									<div className="flex justify-between items-center mt-3">
										<h5 className="font-bold text-red-600">
											${(parseFloat(item.dish?.price || "0") * item.quantity).toFixed(2)}
										</h5>
										<div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
											<button
												onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
												className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-red-500"
											>
												<Minus size={14} />
											</button>
											<span className="w-8 text-center font-bold text-gray-800">
												{item.quantity}
											</span>
											<button
												onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
												className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-600 hover:text-red-500"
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
					<div className="bg-white p-6 rounded-2xl shadow-sm h-fit sticky top-8">
						<h3 className="font-bold text-gray-800 mb-4">Order Summary</h3>
						
						<div className="space-y-3 mb-4">
							<div className="flex justify-between text-sm">
								<span className="text-gray-500">Subtotal</span>
								<span className="font-medium text-gray-800">${subtotal.toFixed(2)}</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-gray-500">Tax (10%)</span>
								<span className="font-medium text-gray-800">${tax.toFixed(2)}</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-gray-500">Delivery Fee</span>
								<span className="font-medium text-gray-800">
									{deliveryFee === 0 ? (
										<span className="text-green-500">Free</span>
									) : (
										`$${deliveryFee.toFixed(2)}`
									)}
								</span>
							</div>
							{subtotal <= 50 && (
								<p className="text-xs text-gray-400">
									Add ${(50 - subtotal).toFixed(2)} more for free delivery
								</p>
							)}
						</div>
						
						<div className="border-t border-dashed border-gray-200 pt-4 mb-6">
							<div className="flex justify-between">
								<span className="font-bold text-gray-800">Total</span>
								<span className="font-bold text-red-600 text-xl">${total.toFixed(2)}</span>
							</div>
						</div>

						<button
							onClick={onCheckout}
							className="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-red-200 hover:shadow-red-300 transform hover:-translate-y-0.5 transition-all"
						>
							Proceed to Checkout
						</button>

						<div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
							<ShoppingCart size={14} />
							<span>Secure checkout powered by Tomato</span>
						</div>
					</div>
				</div>
			) : (
				<div className="bg-white p-12 rounded-2xl text-center">
					<div className="w-20 h-20 mx-auto mb-4 bg-red-50 rounded-full flex items-center justify-center">
						<ShoppingCart size={40} className="text-red-300" />
					</div>
					<h3 className="text-lg font-bold text-gray-800 mb-2">Your cart is empty</h3>
					<p className="text-gray-500 text-sm mb-4">
						Start adding some delicious food to your cart!
					</p>
				</div>
			)}
		</div>
	);
};

// Checkout View Component
export const CheckoutView = ({
	cartItems,
	cartTotal,
	onBack,
	onCompleteCheckout,
	isProcessing,
	walletBalance,
}: {
	cartItems: any[];
	cartTotal: number;
	onBack: () => void;
	onCompleteCheckout: (data: { paymentMethod: string; deliveryAddress: string; promoCode?: string }) => void;
	isProcessing: boolean;
	walletBalance: number;
}) => {
	const [paymentMethod, setPaymentMethod] = useState<"demo" | "wallet">("demo");
	const [deliveryAddress, setDeliveryAddress] = useState("");
	const [promoCode, setPromoCode] = useState("");
	const [promoApplied, setPromoApplied] = useState(false);
	
	const subtotal = cartTotal;
	const deliveryFee = subtotal > 50 ? 0 : 4.99;
	const discount = promoApplied ? subtotal * 0.1 : 0;
	const tax = (subtotal - discount) * 0.1;
	const total = subtotal - discount + deliveryFee + tax;

	const handleApplyPromo = () => {
		if (promoCode.toUpperCase() === "WELCOME50" || promoCode.toUpperCase() === "FREEDEL") {
			setPromoApplied(true);
			toast.success("Promo code applied!");
		} else {
			toast.error("Invalid promo code");
		}
	};

	return (
		<div className="animate-fade-in">
			<div className="flex items-center gap-4 mb-6">
				<button
					onClick={onBack}
					className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
				>
					<ChevronRight className="rotate-180" size={20} />
				</button>
				<div>
					<h2 className="text-2xl font-bold text-gray-800">Checkout</h2>
					<p className="text-gray-500 text-sm">{cartItems?.length || 0} items</p>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 space-y-6">
					{/* Delivery Address */}
					<div className="bg-white p-6 rounded-2xl shadow-sm">
						<h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
							<MapPin size={20} className="text-red-500" />
							Delivery Address
						</h3>
						<textarea
							value={deliveryAddress}
							onChange={(e) => setDeliveryAddress(e.target.value)}
							placeholder="Enter your full delivery address..."
							className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-red-100"
						/>
					</div>

					{/* Promo Code */}
					<div className="bg-white p-6 rounded-2xl shadow-sm">
						<h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
							<Tag size={20} className="text-red-500" />
							Promo Code
						</h3>
						<div className="flex gap-2">
							<input
								type="text"
								value={promoCode}
								onChange={(e) => setPromoCode(e.target.value)}
								placeholder="Enter promo code"
								disabled={promoApplied}
								className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-100 disabled:opacity-50"
							/>
							<button
								onClick={handleApplyPromo}
								disabled={promoApplied || !promoCode}
								className="px-6 py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
							>
								{promoApplied ? "Applied!" : "Apply"}
							</button>
						</div>
						<p className="text-xs text-gray-400 mt-2">Try: WELCOME50 or FREEDEL</p>
					</div>

					{/* Payment Method */}
					<div className="bg-white p-6 rounded-2xl shadow-sm">
						<h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
							<CreditCard size={20} className="text-red-500" />
							Payment Method
						</h3>
						
						<div className="space-y-3">
							<label
								className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
									paymentMethod === "demo"
										? "border-red-500 bg-red-50"
										: "border-gray-200 hover:border-gray-300"
								}`}
							>
								<input
									type="radio"
									name="payment"
									value="demo"
									checked={paymentMethod === "demo"}
									onChange={() => setPaymentMethod("demo")}
									className="sr-only"
								/>
								<div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
									paymentMethod === "demo" ? "border-red-500" : "border-gray-300"
								}`}>
									{paymentMethod === "demo" && (
										<div className="w-3 h-3 rounded-full bg-red-500" />
									)}
								</div>
								<div className="flex-1">
									<p className="font-bold text-gray-800">Demo Payment</p>
									<p className="text-xs text-gray-500">
										Simulated payment for testing (no real charge)
									</p>
								</div>
								<span className="bg-green-100 text-green-600 text-xs font-bold px-2 py-1 rounded-full">
									Recommended
								</span>
							</label>

							<label
								className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
									paymentMethod === "wallet"
										? "border-red-500 bg-red-50"
										: "border-gray-200 hover:border-gray-300"
								} ${walletBalance < total ? "opacity-50 cursor-not-allowed" : ""}`}
							>
								<input
									type="radio"
									name="payment"
									value="wallet"
									checked={paymentMethod === "wallet"}
									onChange={() => walletBalance >= total && setPaymentMethod("wallet")}
									disabled={walletBalance < total}
									className="sr-only"
								/>
								<div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
									paymentMethod === "wallet" ? "border-red-500" : "border-gray-300"
								}`}>
									{paymentMethod === "wallet" && (
										<div className="w-3 h-3 rounded-full bg-red-500" />
									)}
								</div>
								<div className="flex-1">
									<p className="font-bold text-gray-800">Tomato Wallet</p>
									<p className="text-xs text-gray-500">
										Balance: ${walletBalance.toFixed(2)}
										{walletBalance < total && " (Insufficient balance)"}
									</p>
								</div>
								<Wallet size={20} className="text-orange-500" />
							</label>
						</div>
					</div>
				</div>

				{/* Order Summary */}
				<div className="space-y-6">
					<div className="bg-white p-6 rounded-2xl shadow-sm">
						<h3 className="font-bold text-gray-800 mb-4">Order Summary</h3>
						
						<div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
							{cartItems.map((item) => (
								<div key={item.id} className="flex gap-3">
									<img
										src={item.dish?.image || "https://via.placeholder.com/50"}
										alt={item.dish?.name}
										className="w-12 h-12 rounded-lg object-cover"
									/>
									<div className="flex-1 min-w-0">
										<p className="font-medium text-gray-800 text-sm truncate">{item.dish?.name}</p>
										<p className="text-xs text-gray-500">x{item.quantity}</p>
									</div>
									<span className="font-bold text-gray-800 text-sm">
										${(parseFloat(item.dish?.price || "0") * item.quantity).toFixed(2)}
									</span>
								</div>
							))}
						</div>

						<div className="border-t border-gray-100 pt-4 space-y-2">
							<div className="flex justify-between text-sm">
								<span className="text-gray-500">Subtotal</span>
								<span className="font-medium">${subtotal.toFixed(2)}</span>
							</div>
							{promoApplied && (
								<div className="flex justify-between text-sm text-green-600">
									<span>Discount (10%)</span>
									<span>-${discount.toFixed(2)}</span>
								</div>
							)}
							<div className="flex justify-between text-sm">
								<span className="text-gray-500">Delivery Fee</span>
								<span className="font-medium">
									{deliveryFee === 0 ? <span className="text-green-500">Free</span> : `$${deliveryFee.toFixed(2)}`}
								</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-gray-500">Tax (10%)</span>
								<span className="font-medium">${tax.toFixed(2)}</span>
							</div>
						</div>

						<div className="border-t border-dashed border-gray-200 pt-4 mt-4">
							<div className="flex justify-between">
								<span className="font-bold text-gray-800">Total</span>
								<span className="font-bold text-red-600 text-xl">${total.toFixed(2)}</span>
							</div>
						</div>
					</div>

					<button
						onClick={() => onCompleteCheckout({ paymentMethod, deliveryAddress, promoCode })}
						disabled={isProcessing || !deliveryAddress}
						className="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-200 hover:shadow-red-300 transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
					>
						{isProcessing ? (
							<>
								<Loader className="animate-spin" size={20} />
								Processing...
							</>
						) : (
							<>
								<CreditCard size={20} />
								Pay ${total.toFixed(2)}
							</>
						)}
					</button>

					<p className="text-xs text-gray-400 text-center">
						By placing this order, you agree to our Terms of Service
					</p>
				</div>
			</div>
		</div>
	);
};

// Order Tracking View
export const OrderTrackingView = ({
	orderId,
	onBackToDashboard,
}: {
	orderId: string;
	onBackToDashboard: () => void;
}) => {
	const trackingQuery = trpc.getOrderTracking.useQuery(
		{ orderId },
		{ refetchInterval: 10000 }
	);

	if (trackingQuery.isLoading) {
		return (
			<div className="animate-fade-in flex items-center justify-center h-96">
				<div className="text-center">
					<Loader className="animate-spin mx-auto mb-4 text-red-500" size={48} />
					<p className="text-gray-500">Loading order status...</p>
				</div>
			</div>
		);
	}

	if (trackingQuery.error) {
		return (
			<div className="animate-fade-in">
				<div className="bg-red-50 p-6 rounded-2xl text-center">
					<p className="text-red-600">Failed to load order tracking</p>
					<button
						onClick={() => trackingQuery.refetch()}
						className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg"
					>
						Try Again
					</button>
				</div>
			</div>
		);
	}

	const data = trackingQuery.data;
	const tracking = data?.tracking;
	const order = data?.order;
	const restaurant = data?.restaurant;
	const items = data?.items || [];

	return (
		<div className="animate-fade-in">
			<div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-3xl p-8 text-white mb-8 relative overflow-hidden">
				<div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-32 -mt-32" />
				<div className="relative z-10">
					<div className="flex items-center gap-3 mb-4">
						<div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
							<CircleCheck size={28} />
						</div>
						<div>
							<h2 className="text-2xl font-bold">Order Confirmed!</h2>
							<p className="text-green-100 text-sm">{orderId}</p>
						</div>
					</div>
					<p className="text-green-50">{tracking?.statusMessage}</p>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2 space-y-6">
					<div className="bg-white p-6 rounded-2xl shadow-sm">
						<h3 className="font-bold text-gray-800 mb-6">Delivery Progress</h3>
						
						<div className="relative">
							<div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200">
								<div 
									className="w-full bg-green-500 transition-all duration-1000"
									style={{ height: `${tracking?.progress || 0}%` }}
								/>
							</div>

							<div className="space-y-8">
								{tracking?.timeline.map((step: any, idx: number) => {
									const icons: any = {
										confirmed: Receipt,
										preparing: ChefHat,
										ready: Package,
										out_for_delivery: () => <Navigation size={20} />,
										delivered: CircleCheck,
									};
									const Icon = icons[step.status] || CircleDot;

									return (
										<div key={step.status} className="flex gap-4 items-start">
											<div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${
												step.completed
													? "bg-green-500 text-white"
													: "bg-gray-100 text-gray-400"
											}`}>
												<Icon size={20} />
											</div>
											<div className="flex-1 pt-2">
												<p className={`font-bold ${step.completed ? "text-gray-800" : "text-gray-400"}`}>
													{step.label}
												</p>
												{step.completed && tracking?.currentStatus === step.status && (
													<p className="text-sm text-green-600 mt-1">In progress...</p>
												)}
											</div>
										</div>
									);
								})}
							</div>
						</div>
					</div>

					{tracking?.driver && (
						<div className="bg-white p-6 rounded-2xl shadow-sm">
							<h3 className="font-bold text-gray-800 mb-4">Your Delivery Partner</h3>
							<div className="flex items-center gap-4">
								<img
									src={tracking.driver.image}
									alt={tracking.driver.name}
									className="w-16 h-16 rounded-full object-cover"
								/>
								<div className="flex-1">
									<p className="font-bold text-gray-800">{tracking.driver.name}</p>
									<p className="text-sm text-gray-500">Delivery Partner</p>
								</div>
								<div className="flex gap-2">
									<button className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center hover:bg-green-200 transition-colors">
										<Phone size={20} />
									</button>
									<button className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center hover:bg-blue-200 transition-colors">
										<Navigation size={20} />
									</button>
								</div>
							</div>
						</div>
					)}
				</div>

				<div className="space-y-6">
					{restaurant && (
						<div className="bg-white p-6 rounded-2xl shadow-sm">
							<h3 className="font-bold text-gray-800 mb-4">Restaurant</h3>
							<div className="flex items-center gap-3">
								<img
									src={restaurant.image || "https://via.placeholder.com/50"}
									alt={restaurant.name}
									className="w-14 h-14 rounded-xl object-cover"
								/>
								<div>
									<p className="font-bold text-gray-800">{restaurant.name}</p>
									<p className="text-sm text-gray-500">{restaurant.type}</p>
								</div>
							</div>
						</div>
					)}

					<div className="bg-white p-6 rounded-2xl shadow-sm">
						<h3 className="font-bold text-gray-800 mb-4">Order Items</h3>
						<div className="space-y-3">
							{items.map((item: any) => (
								<div key={item.id} className="flex gap-3">
									<img
										src={item.dish?.image || "https://via.placeholder.com/40"}
										alt={item.dish?.name}
										className="w-10 h-10 rounded-lg object-cover"
									/>
									<div className="flex-1 min-w-0">
										<p className="font-medium text-gray-800 text-sm truncate">{item.dish?.name}</p>
										<p className="text-xs text-gray-500">x{item.quantity}</p>
									</div>
									<span className="font-bold text-gray-800 text-sm">
										${(parseFloat(item.priceAtTime || "0") * item.quantity).toFixed(2)}
									</span>
								</div>
							))}
						</div>
						
						<div className="border-t border-dashed border-gray-200 pt-4 mt-4">
							<div className="flex justify-between">
								<span className="font-bold text-gray-800">Total Paid</span>
								<span className="font-bold text-red-600">${parseFloat(order?.totalAmount || "0").toFixed(2)}</span>
							</div>
						</div>
					</div>

					<div className="bg-orange-50 p-4 rounded-2xl">
						<div className="flex items-center gap-3">
							<Clock size={24} className="text-orange-500" />
							<div>
								<p className="text-sm text-orange-600 font-medium">Estimated Delivery</p>
								<p className="font-bold text-orange-700">
									{order?.estimatedDelivery
										? new Date(order.estimatedDelivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
										: "45 minutes"}
								</p>
							</div>
						</div>
					</div>

					<button
						onClick={onBackToDashboard}
						className="w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
					>
						Back to Dashboard
					</button>
				</div>
			</div>
		</div>
	);
};
