"use client";
import React, { useState, useEffect } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { SkeletonLoader } from "@/components/dashboard/shared";
import { 
	MapPin, 
	CreditCard, 
	Wallet,
	ChevronLeft,
	ChevronRight,
	Check,
	UtensilsCrossed,
	Home,
	Briefcase,
	Users,
	Truck,
	Clock,
	Shield
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
	const router = useRouter();
	const [step, setStep] = useState(1); // 1: Address, 2: Payment, 3: Review
	const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
	const [paymentMethod, setPaymentMethod] = useState<"wallet" | "demo" | "polar">("demo");
	const [couponCode, setCouponCode] = useState("");
	const [discount, setDiscount] = useState(0);
	
	const cartQuery = trpc.getCart.useQuery();
	const addressesQuery = trpc.getUserAddresses.useQuery();
	
	const initiateCheckoutMutation = trpc.initiateCheckout.useMutation();
	const checkoutMutation = trpc.completeCheckout.useMutation({
		onSuccess: (data: any) => {
			toast.success("Order placed successfully!");
			router.push(`/tracking/${data.orderId}` as any);
		},
		onError: (error: any) => {
			toast.error("Checkout failed: " + error.message);
		},
	});

	const cart = cartQuery.data;
	const cartItems = cart?.items || [];
	const addresses = addressesQuery.data || [];
	
	// Auto-select default address
	useEffect(() => {
		if (addresses.length > 0 && !selectedAddress) {
			const defaultAddress = addresses.find((a: any) => a.isDefault);
			if (defaultAddress) {
				setSelectedAddress(defaultAddress.id);
			} else {
				setSelectedAddress(addresses[0].id);
			}
		}
	}, [addresses, selectedAddress]);

	// Calculate totals
	const subtotal = cartItems.reduce((sum: number, item: any) => {
		return sum + (parseFloat(item.dish.discountedPrice || item.dish.price) * item.quantity);
	}, 0);
	const deliveryFee = subtotal > 500 ? 0 : 40;
	const tax = subtotal * 0.05;
	const total = subtotal + deliveryFee + tax - discount;

	const handleApplyCoupon = () => {
		if (couponCode.toLowerCase() === "first50") {
			setDiscount(50);
			toast.success("Coupon applied! ₹50 off");
		} else if (couponCode.toLowerCase() === "save20") {
			setDiscount(subtotal * 0.2);
			toast.success("Coupon applied! 20% off");
		} else {
			toast.error("Invalid coupon code");
		}
	};

	const handlePlaceOrder = async () => {
		if (!selectedAddress) {
			toast.error("Please select a delivery address");
			return;
		}

		try {
			const addressObj = addresses.find((a: any) => a.id === selectedAddress);
			const fullAddress = addressObj ? addressObj.fullAddress : "";

			const initResult = await initiateCheckoutMutation.mutateAsync({
				deliveryAddressId: selectedAddress,
				paymentMethod,
				promoCode: couponCode || undefined,
			});

			checkoutMutation.mutate({
				sessionId: initResult.sessionId,
				paymentMethod,
				deliveryAddress: fullAddress,
			});
		} catch (error: any) {
			toast.error("Failed to initiate checkout: " + error.message);
		}
	};

	const getLabelIcon = (label: string) => {
		switch (label) {
			case "home":
				return <Home size={16} />;
			case "work":
				return <Briefcase size={16} />;
			default:
				return <Users size={16} />;
		}
	};

	if (cartQuery.isLoading || addressesQuery.isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h2>
				<SkeletonLoader count={3} />
			</div>
		);
	}

	if (cartItems.length === 0) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">Checkout</h2>
				<div className="bg-white p-12 rounded-2xl text-center">
					<div className="w-20 h-20 mx-auto mb-4 bg-orange-50 rounded-full flex items-center justify-center">
						<UtensilsCrossed size={40} className="text-orange-300" />
					</div>
					<h3 className="text-lg font-bold text-gray-800 mb-2">Your cart is empty</h3>
					<p className="text-gray-500 text-sm mb-6">Add some items to your cart to checkout</p>
					<Link href={"/food-order" as any}>
						<button className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
							Browse Menu
						</button>
					</Link>
				</div>
			</div>
		);
	}

	return (
		<div className="animate-fade-in">
			<div className="flex items-center gap-4 mb-6">
				<Link href={"/cart" as any}>
					<button className="p-2 hover:bg-gray-100 rounded-lg">
						<ChevronLeft size={20} />
					</button>
				</Link>
				<h2 className="text-2xl font-bold text-gray-800">Checkout</h2>
			</div>
			
			{/* Progress Steps */}
			<div className="flex items-center justify-center mb-8">
				{[
					{ num: 1, label: "Address" },
					{ num: 2, label: "Payment" },
					{ num: 3, label: "Review" },
				].map((s, i) => (
					<React.Fragment key={s.num}>
						<div
							className={`flex items-center gap-2 cursor-pointer ${
								step >= s.num ? "text-orange-500" : "text-gray-400"
							}`}
							onClick={() => step > s.num && setStep(s.num)}
						>
							<div
								className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
									step > s.num
										? "bg-orange-500 text-white"
										: step === s.num
										? "bg-orange-500 text-white"
										: "bg-gray-200 text-gray-500"
								}`}
							>
								{step > s.num ? <Check size={16} /> : s.num}
							</div>
							<span className="text-sm font-medium hidden sm:inline">{s.label}</span>
						</div>
						{i < 2 && (
							<div className={`w-12 sm:w-24 h-1 mx-2 rounded ${
								step > s.num ? "bg-orange-500" : "bg-gray-200"
							}`} />
						)}
					</React.Fragment>
				))}
			</div>
			
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main Content */}
				<div className="lg:col-span-2">
					{/* Step 1: Address */}
					{step === 1 && (
						<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
							<h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
								<MapPin size={20} className="text-orange-500" />
								Select Delivery Address
							</h3>
							
							{addresses.length > 0 ? (
								<div className="space-y-3">
									{addresses.map((address: any) => (
										<label
											key={address.id}
											className={`block p-4 rounded-xl border-2 cursor-pointer transition-all ${
												selectedAddress === address.id
													? "border-orange-500 bg-orange-50"
													: "border-gray-200 hover:border-gray-300"
											}`}
										>
											<div className="flex items-start gap-3">
												<input
													type="radio"
													name="address"
													checked={selectedAddress === address.id}
													onChange={() => setSelectedAddress(address.id)}
													className="mt-1 w-4 h-4 text-orange-500 focus:ring-orange-500"
												/>
												<div className="flex-1">
													<div className="flex items-center gap-2">
														<div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
															address.label === "home" ? "bg-blue-100 text-blue-600" :
															address.label === "work" ? "bg-purple-100 text-purple-600" :
															"bg-gray-100 text-gray-600"
														}`}>
															{getLabelIcon(address.label || "other")}
														</div>
														<span className="font-semibold text-gray-800 capitalize">
															{address.label || "Other"}
														</span>
														{address.isDefault && (
															<span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
																Default
															</span>
														)}
													</div>
													<p className="text-gray-600 text-sm mt-2">
														{address.fullAddress}
													</p>
													{(address.apartment || address.landmark) && (
														<p className="text-gray-400 text-xs">
															{[address.apartment, address.landmark].filter(Boolean).join(" • ")}
														</p>
													)}
												</div>
											</div>
										</label>
									))}
								</div>
							) : (
								<div className="text-center py-8">
									<MapPin size={40} className="mx-auto text-gray-300 mb-3" />
									<p className="text-gray-500 mb-4">No addresses saved</p>
									<Link href={"/settings" as any}>
										<button className="text-orange-500 font-medium hover:text-orange-600">
											Add Address
										</button>
									</Link>
								</div>
							)}
							
							<div className="mt-6 flex justify-end">
								<button
									onClick={() => setStep(2)}
									disabled={!selectedAddress}
									className="bg-orange-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
								>
									Continue
									<ChevronRight size={18} />
								</button>
							</div>
						</div>
					)}
					
					{/* Step 2: Payment */}
					{step === 2 && (
						<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
							<h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
								<CreditCard size={20} className="text-orange-500" />
								Payment Method
							</h3>
							
							<div className="space-y-3">
								{[
									{ key: "demo", label: "Demo Payment", icon: CreditCard, desc: "Simulated payment (for testing)" },
									{ key: "wallet", label: "Wallet Balance", icon: Wallet, desc: "Pay using your wallet balance" },
									{ key: "polar", label: "Polar Checkout", icon: CreditCard, desc: "Secure online payment" },
								].map((method) => (
									<label
										key={method.key}
										className={`block p-4 rounded-xl border-2 cursor-pointer transition-all ${
											paymentMethod === method.key
												? "border-orange-500 bg-orange-50"
												: "border-gray-200 hover:border-gray-300"
										}`}
									>
										<div className="flex items-center gap-3">
											<input
												type="radio"
												name="payment"
												checked={paymentMethod === method.key}
												onChange={() => setPaymentMethod(method.key as any)}
												className="w-4 h-4 text-orange-500 focus:ring-orange-500"
											/>
											<div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
												<method.icon size={20} className="text-gray-600" />
											</div>
											<div>
												<span className="font-semibold text-gray-800">{method.label}</span>
												<p className="text-gray-500 text-xs">{method.desc}</p>
											</div>
										</div>
									</label>
								))}
							</div>
							
							<div className="mt-6 flex justify-between">
								<button
									onClick={() => setStep(1)}
									className="text-gray-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 flex items-center gap-2"
								>
									<ChevronLeft size={18} />
									Back
								</button>
								<button
									onClick={() => setStep(3)}
									className="bg-orange-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-600 flex items-center gap-2"
								>
									Continue
									<ChevronRight size={18} />
								</button>
							</div>
						</div>
					)}
					
					{/* Step 3: Review */}
					{step === 3 && (
						<div className="space-y-4">
							{/* Order Items */}
							<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
								<h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
									<UtensilsCrossed size={20} className="text-orange-500" />
									Order Items
								</h3>
								
								{cart?.restaurant && (
									<div className="flex items-center gap-3 pb-4 border-b border-gray-100">
										<div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
											<UtensilsCrossed size={20} className="text-orange-500" />
										</div>
										<div>
											<h4 className="font-semibold text-gray-800">{cart.restaurant.name}</h4>
											<p className="text-xs text-gray-500">{cart.restaurant.address}</p>
										</div>
									</div>
								)}
								
								<div className="space-y-3 mt-4">
									{cartItems.map((item: any) => (
										<div key={item.id} className="flex justify-between items-center">
											<div className="flex items-center gap-3">
												<div className="w-12 h-12 rounded-lg overflow-hidden relative">
													{item.dish.image ? (
														<Image
															src={item.dish.image}
															alt={item.dish.name}
															fill
															className="object-cover"
														/>
													) : (
														<div className="w-full h-full bg-orange-100 flex items-center justify-center">
															<UtensilsCrossed size={16} className="text-orange-400" />
														</div>
													)}
												</div>
												<div>
													<h4 className="text-sm font-medium text-gray-800">{item.dish.name}</h4>
													<p className="text-xs text-gray-500">× {item.quantity}</p>
												</div>
											</div>
											<span className="font-semibold text-gray-800">
												₹{(parseFloat(item.dish.discountedPrice || item.dish.price) * item.quantity).toFixed(0)}
											</span>
										</div>
									))}
								</div>
							</div>
							
							{/* Delivery Info */}
							<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
								<div className="flex items-center gap-3">
									<Truck size={20} className="text-orange-500" />
									<div>
										<h4 className="font-semibold text-gray-800">Delivery to</h4>
										{selectedAddress && addresses.find((a: any) => a.id === selectedAddress) && (
											<p className="text-sm text-gray-500">
												{addresses.find((a: any) => a.id === selectedAddress)?.fullAddress}
											</p>
										)}
									</div>
								</div>
								<div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
									<Clock size={20} className="text-orange-500" />
									<div>
										<h4 className="font-semibold text-gray-800">Estimated Delivery</h4>
										<p className="text-sm text-gray-500">30-45 minutes</p>
									</div>
								</div>
							</div>
							
							<div className="flex justify-between">
								<button
									onClick={() => setStep(2)}
									className="text-gray-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 flex items-center gap-2"
								>
									<ChevronLeft size={18} />
									Back
								</button>
							</div>
						</div>
					)}
				</div>
				
				{/* Order Summary */}
				<div className="lg:col-span-1">
					<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-4">
						<h3 className="font-bold text-gray-800 mb-4">Order Summary</h3>
						
						{/* Coupon */}
						<div className="mb-4">
							<div className="flex gap-2">
								<input
									type="text"
									placeholder="Coupon code"
									value={couponCode}
									onChange={(e) => setCouponCode(e.target.value)}
									className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
								/>
								<button
									onClick={handleApplyCoupon}
									className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
								>
									Apply
								</button>
							</div>
							<p className="text-xs text-gray-400 mt-1">Try: FIRST50, SAVE20</p>
						</div>
						
						<div className="space-y-3 text-sm">
							<div className="flex justify-between text-gray-600">
								<span>Subtotal ({cartItems.length} items)</span>
								<span>₹{subtotal.toFixed(2)}</span>
							</div>
							<div className="flex justify-between text-gray-600">
								<span>Delivery Fee</span>
								<span className={deliveryFee === 0 ? "text-green-600" : ""}>
									{deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
								</span>
							</div>
							<div className="flex justify-between text-gray-600">
								<span>Tax (5%)</span>
								<span>₹{tax.toFixed(2)}</span>
							</div>
							{discount > 0 && (
								<div className="flex justify-between text-green-600">
									<span>Discount</span>
									<span>-₹{discount.toFixed(2)}</span>
								</div>
							)}
							<div className="border-t pt-3 flex justify-between font-bold text-gray-800">
								<span>Total</span>
								<span>₹{total.toFixed(2)}</span>
							</div>
						</div>
						
						{step === 3 && (
							<button
								onClick={handlePlaceOrder}
								disabled={checkoutMutation.isPending || initiateCheckoutMutation.isPending}
								className="w-full mt-6 bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
							>
								{checkoutMutation.isPending || initiateCheckoutMutation.isPending ? (
									"Processing..."
								) : (
									<>
										<Shield size={18} />
										Place Order
									</>
								)}
							</button>
						)}
						
						<div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
							<Shield size={14} />
							<span>Secure checkout</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
