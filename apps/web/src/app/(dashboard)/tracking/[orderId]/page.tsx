"use client";
import React, { useEffect, useState } from "react";
import { trpc } from "@/utils/trpc";
import { useParams } from "next/navigation";
import { SkeletonLoader } from "@/components/dashboard/shared";
import { 
	MapPin, 
	Phone, 
	Clock, 
	CheckCircle2, 
	Package,
	ChefHat,
	Truck,
	Home,
	XCircle,
	ArrowLeft,
	UtensilsCrossed
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function TrackingPage() {
	const params = useParams();
	const orderId = params.orderId as string;
	const [currentTime, setCurrentTime] = useState(new Date());
	
	const orderQuery = trpc.getOrderById.useQuery({ orderId }, {
		refetchInterval: 30000, // Refetch every 30 seconds
	});
	
	// Update time every minute
	useEffect(() => {
		const interval = setInterval(() => {
			setCurrentTime(new Date());
		}, 60000);
		return () => clearInterval(interval);
	}, []);
	
	const order = orderQuery.data;
	
	const statusSteps = [
		{ key: "pending", label: "Order Placed", icon: Package },
		{ key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
		{ key: "preparing", label: "Preparing", icon: ChefHat },
		{ key: "ready", label: "Ready", icon: Package },
		{ key: "out_for_delivery", label: "On the Way", icon: Truck },
		{ key: "delivered", label: "Delivered", icon: Home },
	];
	
	const getCurrentStepIndex = (status: string) => {
		if (status === "cancelled") return -1;
		return statusSteps.findIndex((s) => s.key === status);
	};

	if (orderQuery.isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">Order Tracking</h2>
				<SkeletonLoader count={3} />
			</div>
		);
	}

	if (!order) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">Order Tracking</h2>
				<div className="bg-white p-12 rounded-2xl text-center">
					<div className="w-20 h-20 mx-auto mb-4 bg-red-50 rounded-full flex items-center justify-center">
						<XCircle size={40} className="text-red-300" />
					</div>
					<h3 className="text-lg font-bold text-gray-800 mb-2">Order not found</h3>
					<p className="text-gray-500 text-sm mb-6">
						We couldn't find an order with this ID
					</p>
					<Link href="/orders">
						<button className="bg-orange-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
							View All Orders
						</button>
					</Link>
				</div>
			</div>
		);
	}

	const currentStepIndex = getCurrentStepIndex(order.status);

	return (
		<div className="animate-fade-in">
			<div className="flex items-center gap-4 mb-6">
				<Link href="/orders">
					<button className="p-2 hover:bg-gray-100 rounded-lg">
						<ArrowLeft size={20} />
					</button>
				</Link>
				<div>
					<h2 className="text-2xl font-bold text-gray-800">Track Order</h2>
					<p className="text-gray-500 text-sm">
						Order #{orderId.slice(0, 8).toUpperCase()}
					</p>
				</div>
			</div>
			
			{order.status === "cancelled" ? (
				<div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
					<div className="flex items-center gap-3">
						<XCircle size={24} className="text-red-500" />
						<div>
							<h3 className="font-semibold text-red-800">Order Cancelled</h3>
							<p className="text-red-600 text-sm">This order has been cancelled</p>
						</div>
					</div>
				</div>
			) : order.status === "delivered" ? (
				<div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
					<div className="flex items-center gap-3">
						<CheckCircle2 size={24} className="text-green-500" />
						<div>
							<h3 className="font-semibold text-green-800">Order Delivered!</h3>
							<p className="text-green-600 text-sm">Your order has been delivered successfully</p>
						</div>
					</div>
				</div>
			) : (
				<div className="bg-orange-50 border border-orange-200 rounded-xl p-6 mb-6">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center animate-pulse">
								<Truck size={24} className="text-white" />
							</div>
							<div>
								<h3 className="font-semibold text-orange-800">
									{order.status === "preparing" && "Your order is being prepared"}
									{order.status === "ready" && "Your order is ready for pickup"}
									{order.status === "out_for_delivery" && "Your order is on the way!"}
									{order.status === "pending" && "Order placed successfully"}
									{order.status === "confirmed" && "Order confirmed by restaurant"}
								</h3>
								<p className="text-orange-600 text-sm">Estimated delivery: 30-45 mins</p>
							</div>
						</div>
						<div className="text-right">
							<Clock size={20} className="text-orange-500 inline-block mb-1" />
							<p className="text-orange-600 text-sm font-medium">
								{currentTime.toLocaleTimeString("en-IN", {
									hour: "2-digit",
									minute: "2-digit",
								})}
							</p>
						</div>
					</div>
				</div>
			)}
			
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Order Progress */}
				<div className="lg:col-span-2">
					<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
						<h3 className="font-bold text-gray-800 mb-6">Order Progress</h3>
						
						<div className="relative">
							{statusSteps.map((step, index) => {
								const isCompleted = index <= currentStepIndex;
								const isCurrent = index === currentStepIndex;
								const Icon = step.icon;
								
								return (
									<div key={step.key} className="flex gap-4 pb-8 last:pb-0 relative">
										{/* Vertical Line */}
										{index < statusSteps.length - 1 && (
											<div
												className={`absolute left-5 top-10 w-0.5 h-full -translate-x-1/2 ${
													isCompleted && index < currentStepIndex
														? "bg-orange-500"
														: "bg-gray-200"
												}`}
											/>
										)}
										
										{/* Icon */}
										<div
											className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 relative z-10 ${
												isCompleted
													? "bg-orange-500 text-white"
													: "bg-gray-200 text-gray-400"
											} ${isCurrent ? "ring-4 ring-orange-100" : ""}`}
										>
											<Icon size={20} />
										</div>
										
										{/* Content */}
										<div className={`flex-1 ${isCompleted ? "" : "opacity-50"}`}>
											<h4 className={`font-semibold ${isCompleted ? "text-gray-800" : "text-gray-500"}`}>
												{step.label}
											</h4>
											<p className="text-gray-500 text-sm">
												{step.key === "pending" && "Your order has been placed"}
												{step.key === "confirmed" && "Restaurant has confirmed your order"}
												{step.key === "preparing" && "Chef is preparing your food"}
												{step.key === "ready" && "Your order is packed and ready"}
												{step.key === "out_for_delivery" && "Delivery partner is on the way"}
												{step.key === "delivered" && "Order delivered to your doorstep"}
											</p>
											{isCurrent && (
												<span className="inline-block mt-2 px-3 py-1 bg-orange-100 text-orange-600 text-xs font-medium rounded-full">
													Current Status
												</span>
											)}
										</div>
									</div>
								);
							})}
						</div>
					</div>
					
					{/* Delivery Map Placeholder */}
					<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-4">
						<h3 className="font-bold text-gray-800 mb-4">Delivery Location</h3>
						<div className="h-48 bg-gradient-to-br from-green-100 to-green-200 rounded-xl flex items-center justify-center">
							<div className="text-center">
								<MapPin size={40} className="text-green-500 mx-auto mb-2" />
								<p className="text-green-700 text-sm">Live tracking coming soon</p>
							</div>
						</div>
						{order.address && (
							<div className="mt-4 p-3 bg-gray-50 rounded-lg">
								<p className="text-sm font-medium text-gray-800">Delivering to:</p>
								<p className="text-sm text-gray-600">
									{order.address.street}, {order.address.city}
								</p>
								<p className="text-xs text-gray-400">
									{order.address.state} - {order.address.zipCode}
								</p>
							</div>
						)}
					</div>
				</div>
				
				{/* Order Details */}
				<div className="lg:col-span-1">
					<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-4">
						<h3 className="font-bold text-gray-800 mb-4">Order Details</h3>
						
						{/* Restaurant */}
						{order.restaurant && (
							<div className="flex items-center gap-3 pb-4 border-b border-gray-100">
								<div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center overflow-hidden relative">
									{order.restaurant.image ? (
										<Image
											src={order.restaurant.image}
											alt={order.restaurant.name}
											fill
											className="object-cover"
										/>
									) : (
										<UtensilsCrossed size={24} className="text-orange-500" />
									)}
								</div>
								<div>
									<h4 className="font-semibold text-gray-800">{order.restaurant.name}</h4>
									<p className="text-xs text-gray-500">{order.restaurant.address}</p>
								</div>
							</div>
						)}
						
						{/* Items */}
						<div className="py-4 border-b border-gray-100">
							<h4 className="text-sm font-medium text-gray-600 mb-3">Items Ordered</h4>
							<div className="space-y-2">
								{order.items?.map((item: any) => (
									<div key={item.id} className="flex justify-between text-sm">
										<span className="text-gray-800">
											{item.dish?.name} × {item.quantity}
										</span>
										<span className="text-gray-600">
											₹{(parseFloat(item.price) * item.quantity).toFixed(0)}
										</span>
									</div>
								))}
							</div>
						</div>
						
						{/* Payment */}
						<div className="py-4 border-b border-gray-100">
							<div className="flex justify-between text-sm mb-2">
								<span className="text-gray-600">Subtotal</span>
								<span>₹{(parseFloat(order.totalAmount) - 40 - parseFloat(order.totalAmount) * 0.05).toFixed(0)}</span>
							</div>
							<div className="flex justify-between text-sm mb-2">
								<span className="text-gray-600">Delivery</span>
								<span>₹40</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-gray-600">Tax</span>
								<span>₹{(parseFloat(order.totalAmount) * 0.05).toFixed(0)}</span>
							</div>
						</div>
						
						<div className="pt-4 flex justify-between font-bold text-gray-800">
							<span>Total Paid</span>
							<span>₹{parseFloat(order.totalAmount).toFixed(0)}</span>
						</div>
						
						<div className="mt-4 text-xs text-gray-400 text-center">
							Payment: {order.paymentMethod?.toUpperCase() || "COD"}
						</div>
						
						{/* Support */}
						<div className="mt-6 pt-4 border-t border-gray-100">
							<button className="w-full flex items-center justify-center gap-2 py-2 text-orange-500 font-medium hover:bg-orange-50 rounded-lg">
								<Phone size={16} />
								Contact Support
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
