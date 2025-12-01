"use client";
import React, { useState } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { SkeletonLoader } from "@/components/dashboard/shared";
import { 
	Package, 
	Clock, 
	CheckCircle2, 
	XCircle,
	ChefHat,
	Truck,
	MapPin,
	ChevronRight,
	Search,
	Filter
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function OrdersPage() {
	const [filter, setFilter] = useState<"all" | "active" | "completed" | "cancelled">("all");
	const [searchQuery, setSearchQuery] = useState("");
	
	const ordersQuery = trpc.getUserOrders.useQuery();
	
	const allOrders = ordersQuery.data || [];
	
	// Filter orders
	const filteredOrders = allOrders.filter((order: any) => {
		if (filter === "active") {
			return ["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(order.status);
		}
		if (filter === "completed") {
			return order.status === "delivered";
		}
		if (filter === "cancelled") {
			return order.status === "cancelled";
		}
		return true;
	}).filter((order: any) => {
		if (!searchQuery) return true;
		return order.restaurant?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			   order.id.toLowerCase().includes(searchQuery.toLowerCase());
	});

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "pending":
				return <Clock size={16} className="text-yellow-500" />;
			case "confirmed":
				return <CheckCircle2 size={16} className="text-blue-500" />;
			case "preparing":
				return <ChefHat size={16} className="text-orange-500" />;
			case "ready":
				return <Package size={16} className="text-purple-500" />;
			case "out_for_delivery":
				return <Truck size={16} className="text-blue-500" />;
			case "delivered":
				return <CheckCircle2 size={16} className="text-green-500" />;
			case "cancelled":
				return <XCircle size={16} className="text-red-500" />;
			default:
				return <Clock size={16} className="text-gray-500" />;
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "pending":
				return "bg-yellow-100 text-yellow-700";
			case "confirmed":
				return "bg-blue-100 text-blue-700";
			case "preparing":
				return "bg-orange-100 text-orange-700";
			case "ready":
				return "bg-purple-100 text-purple-700";
			case "out_for_delivery":
				return "bg-blue-100 text-blue-700";
			case "delivered":
				return "bg-green-100 text-green-700";
			case "cancelled":
				return "bg-red-100 text-red-700";
			default:
				return "bg-gray-100 text-gray-700";
		}
	};

	const formatStatus = (status: string) => {
		return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
	};

	if (ordersQuery.isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h2>
				<SkeletonLoader count={3} />
			</div>
		);
	}

	return (
		<div className="animate-fade-in">
			<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
				<div>
					<h2 className="text-2xl font-bold text-gray-800">My Orders</h2>
					<p className="text-gray-500 text-sm">{allOrders.length} total orders</p>
				</div>
				
				{/* Search */}
				<div className="relative w-full sm:w-64">
					<Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
					<input
						type="text"
						placeholder="Search orders..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
					/>
				</div>
			</div>
			
			{/* Filter Tabs */}
			<div className="flex gap-2 mb-6 overflow-x-auto pb-2">
				{[
					{ key: "all", label: "All Orders" },
					{ key: "active", label: "Active" },
					{ key: "completed", label: "Completed" },
					{ key: "cancelled", label: "Cancelled" },
				].map((tab) => (
					<button
						key={tab.key}
						onClick={() => setFilter(tab.key as any)}
						className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
							filter === tab.key
								? "bg-orange-500 text-white"
								: "bg-white text-gray-600 hover:bg-gray-50"
						}`}
					>
						{tab.label}
					</button>
				))}
			</div>
			
			{filteredOrders.length > 0 ? (
				<div className="space-y-4">
					{filteredOrders.map((order: any) => (
						<div
							key={order.id}
							className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
						>
							<div className="flex flex-col sm:flex-row justify-between gap-4">
								<div className="flex gap-4">
									{/* Restaurant Image */}
									<div className="w-16 h-16 rounded-xl overflow-hidden relative flex-shrink-0 bg-orange-100">
										{order.restaurant?.image ? (
											<Image
												src={order.restaurant.image}
												alt={order.restaurant.name}
												fill
												className="object-cover"
											/>
										) : (
											<div className="w-full h-full flex items-center justify-center">
												<ChefHat size={24} className="text-orange-400" />
											</div>
										)}
									</div>
									
									{/* Order Details */}
									<div>
										<h4 className="font-semibold text-gray-800">
											{order.restaurant?.name || "Restaurant"}
										</h4>
										<p className="text-gray-500 text-xs mt-0.5">
											Order #{order.id.slice(0, 8).toUpperCase()}
										</p>
										<p className="text-gray-400 text-xs mt-1">
											{new Date(order.createdAt).toLocaleDateString("en-IN", {
												day: "numeric",
												month: "short",
												year: "numeric",
												hour: "2-digit",
												minute: "2-digit",
											})}
										</p>
									</div>
								</div>
								
								<div className="flex flex-col sm:items-end justify-between">
									{/* Status Badge */}
									<div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
										{getStatusIcon(order.status)}
										{formatStatus(order.status)}
									</div>
									
									{/* Total */}
									<div className="mt-2 sm:mt-0">
										<span className="text-lg font-bold text-gray-800">
											₹{parseFloat(order.totalAmount).toFixed(0)}
										</span>
										<span className="text-gray-400 text-xs ml-1">
											({order.items?.length || 0} items)
										</span>
									</div>
								</div>
							</div>
							
							{/* Items Preview */}
							{order.items && order.items.length > 0 && (
								<div className="mt-3 pt-3 border-t border-gray-100">
									<p className="text-xs text-gray-500">
										{order.items.slice(0, 3).map((item: any, i: number) => (
											<span key={item.id}>
												{item.dish?.name} × {item.quantity}
												{i < Math.min(order.items.length, 3) - 1 && ", "}
											</span>
										))}
										{order.items.length > 3 && (
											<span className="text-orange-500"> +{order.items.length - 3} more</span>
										)}
									</p>
								</div>
							)}
							
							{/* Action Buttons */}
							<div className="mt-4 flex gap-2">
							{["pending", "confirmed", "preparing", "ready", "out_for_delivery"].includes(order.status) && (
								<Link href={`/tracking/${order.id}` as any} className="flex-1">
										<button className="w-full flex items-center justify-center gap-2 bg-orange-500 text-white py-2 rounded-lg text-sm font-medium hover:bg-orange-600">
											<MapPin size={14} />
											Track Order
										</button>
									</Link>
								)}
								<button className="flex items-center justify-center gap-1 px-4 py-2 text-gray-600 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200">
									View Details
									<ChevronRight size={14} />
								</button>
							</div>
						</div>
					))}
				</div>
			) : (
				<div className="bg-white p-12 rounded-2xl text-center">
					<div className="w-20 h-20 mx-auto mb-4 bg-orange-50 rounded-full flex items-center justify-center">
						<Package size={40} className="text-orange-300" />
					</div>
					<h3 className="text-lg font-bold text-gray-800 mb-2">
						{filter === "all" ? "No orders yet" : `No ${filter} orders`}
					</h3>
					<p className="text-gray-500 text-sm mb-6">
						{filter === "all" 
							? "Place your first order and it will appear here"
							: `You don't have any ${filter} orders`
						}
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
