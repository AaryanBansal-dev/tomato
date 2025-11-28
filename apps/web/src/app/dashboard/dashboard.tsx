"use client";
import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import {
	LayoutDashboard,
	ShoppingBag,
	Grid,
	MessageSquare,
	Star,
	Clock,
	FileText,
	Settings,
	Search,
	Bell,
	MessageCircle,
	ChevronDown,
	Plus,
	Minus,
	MapPin,
	Utensils,
	Truck,
	Gem,
	Heart,
	Wallet,
	ArrowRightLeft,
	ArrowUpCircle,
	Check,
	Filter,
	ChevronRight,
	CreditCard,
	BellRing,
	Loader,
} from "lucide-react";

// --- Types ---
interface OrderItem {
	id: number;
	name: string;
	price: number;
	quantity: number;
	image: string;
}

// Loading skeleton component
const SkeletonLoader = ({ count = 4 }: { count?: number }) => (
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
const ErrorComponent = ({ error }: { error: Error | null }) => (
	<div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
		Error loading data: {error?.message}
	</div>
);

// --- Sub-Components ---

interface DishCardProps {
	dish: any;
	onAdd?: () => void;
}

const DishCard = ({ dish, onAdd }: DishCardProps) => {
	const [isAdded, setIsAdded] = useState(false);

	const handleAdd = () => {
		setIsAdded(!isAdded);
		onAdd?.();
	};

	const price = parseFloat(
		typeof dish.price === "string" ? dish.price : dish.price.toString()
	);
	const rating = parseFloat(
		typeof dish.rating === "string" ? dish.rating : dish.rating.toString()
	);

	return (
		<div className="bg-white p-4 rounded-2xl shadow-sm hover:shadow-xl transition-shadow duration-300 group h-full flex flex-col">
			<div className="relative mb-3">
				<img
					src={dish.image || "https://via.placeholder.com/400"}
					alt={dish.name}
					className="w-full h-40 object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
				/>
				{dish.discount && (
					<span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
						{dish.discount}
					</span>
				)}
				<button className="absolute top-2 right-2 p-1.5 bg-white/80 backdrop-blur-sm rounded-full text-gray-400 hover:text-red-500 transition-colors">
					<Heart size={16} />
				</button>
			</div>
			<h4 className="font-bold text-gray-800 mb-1 truncate">{dish.name}</h4>
			<div className="flex items-center gap-1 mb-3">
				<h5 className="font-bold text-red-600">${price.toFixed(2)}</h5>
			</div>
			<div className="flex justify-between items-center text-xs text-gray-500 mt-auto">
				<div className="flex items-center gap-1">
					<Star size={12} className="text-yellow-400 fill-yellow-400" />
					<span className="font-medium text-gray-700">{rating}</span>
				</div>
				<div className="flex items-center gap-1">
					<Clock size={12} />
					<span>{dish.deliveryTime || "25-30 min"}</span>
				</div>

				{/* Animated Add Button */}
				<button
					onClick={handleAdd}
					className={`p-1.5 rounded-lg transition-all duration-500 ease-out transform ${
						isAdded
							? "bg-green-500 text-white rotate-360 scale-110 shadow-lg shadow-green-200"
							: "bg-red-100 text-red-600 hover:bg-red-500 hover:text-white"
					}`}
				>
					{isAdded ? <Check size={16} strokeWidth={3} /> : <Plus size={16} />}
				</button>
			</div>
		</div>
	);
};

const DashboardView = ({
	dishes,
	restaurants,
	dishesCat,
	categoriesData,
	offersData,
}: {
	dishes: any[];
	restaurants: any[];
	dishesCat: any[];
	categoriesData: any[];
	offersData: any[];
}) => (
	<div className="animate-fade-in">
		{/* Banner */}
		<div className="relative w-full h-48 md:h-64 bg-linear-to-r from-red-500 to-orange-400 rounded-3xl overflow-hidden mb-8 shadow-lg shadow-red-200">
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
						Lorem ipsum is placeholder text commonly used in the graphic.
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
				<a
					href="#"
					className="text-red-500 text-sm font-bold hover:underline"
				>
					See All
				</a>
			</div>
			<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
				{categoriesData && categoriesData.length > 0 ? (
					categoriesData.slice(0, 5).map((cat, idx) => (
						<div
							key={cat.id}
							className={`flex flex-col items-center justify-center p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
								idx === 0
									? "bg-red-500 text-white shadow-lg shadow-red-200"
									: "bg-white text-gray-600 hover:bg-red-50"
							}`}
						>
							<div
								className={`p-3 rounded-full mb-2 flex items-center justify-center ${
									idx === 0
										? "bg-white text-red-500"
										: "bg-gray-100 text-gray-500"
								}`}
							>
								{idx === 0 ? (
									<Heart size={20} />
								) : idx === 1 ? (
									<Truck size={20} />
								) : idx === 2 ? (
									<Utensils size={20} />
								) : idx === 3 ? (
									<Gem size={20} />
								) : (
									<MapPin size={20} />
								)}
							</div>
							<h4 className="font-bold text-sm mb-0.5">{cat.name}</h4>
							<p
								className={`text-xs ${
									idx === 0 ? "text-red-100" : "text-gray-400"
								}`}
							>
								{cat.count}
							</p>
						</div>
					))
				) : (
					<div className="col-span-5 text-center text-gray-500">
						No categories available
					</div>
				)}
			</div>
		</div>

		{/* Special Offers */}
		{offersData && offersData.length > 0 && (
			<div className="mb-8">
				<div className="flex justify-between items-center mb-4">
					<h3 className="text-xl font-bold text-gray-800">Special Offers</h3>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
					{offersData.map((offer) => (
						<div
							key={offer.id}
							className={`${offer.bg || "bg-orange-50"} p-4 rounded-2xl flex items-center justify-between border border-transparent hover:border-current cursor-pointer transition-all ${offer.text || "text-orange-600"}`}
						>
							<div>
								<h4 className="font-bold text-lg leading-tight mb-1">
									{offer.title}
								</h4>
								<p className="text-xs font-medium opacity-80 mb-2">
									{offer.subtitle}
								</p>
								<span className="text-[10px] font-bold bg-white/50 px-2 py-1 rounded uppercase tracking-wider">
									{offer.code}
								</span>
							</div>
							<div className="text-4xl">{offer.icon || "🎁"}</div>
						</div>
					))}
				</div>
			</div>
		)}

		{/* Popular Dishes */}
		<div className="mb-8">
			<div className="flex justify-between items-center mb-4">
				<h3 className="text-xl font-bold text-gray-800">Popular Dishes</h3>
				<a
					href="#"
					className="text-red-500 text-sm font-bold hover:underline"
				>
					See All
				</a>
			</div>
			{dishes && dishes.length > 0 ? (
				<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
					{dishes.slice(0, 4).map((dish) => (
						<DishCard key={dish.id} dish={dish} />
					))}
				</div>
			) : (
				<SkeletonLoader count={4} />
			)}
		</div>

		{/* Restaurants Nearby */}
		<div className="mb-8">
			<div className="flex justify-between items-center mb-4">
				<h3 className="text-xl font-bold text-gray-800">Restaurants Nearby</h3>
				<a
					href="#"
					className="text-red-500 text-sm font-bold hover:underline"
				>
					See All
				</a>
			</div>
			{restaurants && restaurants.length > 0 ? (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
					{restaurants.slice(0, 4).map((restaurant) => (
						<div
							key={restaurant.id}
							className="bg-white p-3 rounded-2xl flex items-center gap-3 shadow-sm hover:shadow-md transition-all cursor-pointer"
						>
							<img
								src={
									restaurant.image ||
									"https://via.placeholder.com/100"
								}
								alt={restaurant.name}
								className="w-16 h-16 rounded-xl object-cover"
							/>
							<div className="flex-1 min-w-0">
								<h4 className="font-bold text-gray-800 text-sm truncate">
									{restaurant.name}
								</h4>
								<div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
									<Star
										size={10}
										className="text-yellow-400 fill-yellow-400"
									/>
									<span className="font-medium">
										{parseFloat(restaurant.rating || "4.5")}
									</span>
									<span className="w-1 h-1 bg-gray-300 rounded-full mx-1"></span>
									<span>{restaurant.type}</span>
								</div>
								<div className="flex items-center text-xs text-gray-400">
									<Clock size={10} className="mr-1" />{" "}
									{restaurant.deliveryTime || "20-30 min"}
								</div>
							</div>
						</div>
					))}
				</div>
			) : (
				<div className="text-center text-gray-500">No restaurants found</div>
			)}
		</div>
	</div>
);

const FoodOrderView = ({ dishes }: { dishes: any[] }) => (
	<div className="animate-fade-in space-y-6">
		<div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
			<div>
				<h2 className="text-2xl font-bold text-gray-800 mb-1">Food Order</h2>
				<p className="text-gray-500 text-sm">
					Find the best food for your taste
				</p>
			</div>
			<div className="flex gap-2">
				<button className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm text-gray-600 hover:text-red-500 font-medium text-sm">
					<Filter size={16} /> Filter
				</button>
				<button className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg shadow-md shadow-red-200 font-medium text-sm">
					Pizza <ChevronDown size={16} />
				</button>
			</div>
		</div>

		{/* Category Tabs */}
		<div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
			{["All", "Pizza", "Burger", "Pasta", "Chicken", "Drink", "Dessert"].map(
				(tab, idx) => (
					<button
						key={tab}
						className={`px-6 py-2 rounded-full whitespace-nowrap text-sm font-bold transition-all ${
							idx === 0
								? "bg-red-500 text-white shadow-lg shadow-red-200"
								: "bg-white text-gray-500 hover:bg-gray-50"
						}`}
					>
						{tab}
					</button>
				)
			)}
		</div>

		{dishes && dishes.length > 0 ? (
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
				{dishes.map((dish) => (
					<DishCard key={dish.id} dish={dish} />
				))}
			</div>
		) : (
			<SkeletonLoader count={8} />
		)}
	</div>
);

const OrderHistoryView = ({ orders }: { orders: any[] }) => {
	return (
		<div className="animate-fade-in">
			<h2 className="text-2xl font-bold text-gray-800 mb-6">Order History</h2>
			{orders && orders.length > 0 ? (
				<div className="bg-white rounded-2xl shadow-sm overflow-hidden">
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
									<th className="p-4 font-semibold">Order ID</th>
									<th className="p-4 font-semibold">Date & Time</th>
									<th className="p-4 font-semibold">Total Amount</th>
									<th className="p-4 font-semibold">Status</th>
									<th className="p-4 font-semibold">Action</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100 text-sm">
								{orders.map((order) => (
									<tr
										key={order.id}
										className="hover:bg-gray-50 transition-colors"
									>
										<td className="p-4 font-bold text-gray-800">
											{order.orderId}
										</td>
										<td className="p-4 text-gray-500">
											{new Date(order.createdAt).toLocaleString()}
										</td>
										<td className="p-4 font-bold text-gray-800">
											${parseFloat(order.totalAmount || "0").toFixed(2)}
										</td>
										<td className="p-4">
											<span
												className={`px-3 py-1 rounded-full text-xs font-bold ${
													order.status === "delivered" ||
													order.status === "confirmed"
														? "bg-green-100 text-green-600"
														: order.status === "cancelled"
														? "bg-red-100 text-red-600"
														: "bg-yellow-100 text-yellow-600"
												}`}
											>
												{order.status.charAt(0).toUpperCase() +
													order.status.slice(1)}
											</span>
										</td>
										<td className="p-4">
											<button className="text-red-500 hover:text-red-700 font-medium text-xs">
												View Details
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<div className="p-4 border-t border-gray-100 text-center">
						<button className="text-gray-500 hover:text-red-500 text-sm font-medium">
							Load More Orders
						</button>
					</div>
				</div>
			) : (
				<div className="bg-white p-8 rounded-2xl text-center">
					<p className="text-gray-500">No orders yet</p>
				</div>
			)}
		</div>
	);
};

const SettingsView = ({ userProfile, onUpdateProfile }: { userProfile: any; onUpdateProfile: (data: any) => void }) => {
	const [firstName, setFirstName] = useState(userProfile?.firstName || "");
	const [lastName, setLastName] = useState(userProfile?.lastName || "");
	const [image, setImage] = useState(userProfile?.image || "");

	const handleSave = () => {
		onUpdateProfile({
			firstName,
			lastName,
			image,
		});
	};

	return (
		<div className="animate-fade-in max-w-2xl">
			<h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>

			<div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
				<div className="flex items-center gap-4 mb-6">
					<img
						src={
							image ||
							"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
						}
						alt="Profile"
						className="w-20 h-20 rounded-full object-cover border-4 border-gray-100"
					/>
					<div>
						<button className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-500 hover:text-white transition-colors mb-2">
							Change Picture
						</button>
						<p className="text-gray-400 text-xs">
							JPG, GIF or PNG. Max size of 800K
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
					<div className="space-y-2">
						<label className="text-sm font-bold text-gray-700">
							First Name
						</label>
						<input
							type="text"
							value={firstName}
							onChange={(e) => setFirstName(e.target.value)}
							className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-100"
						/>
					</div>
					<div className="space-y-2">
						<label className="text-sm font-bold text-gray-700">
							Last Name
						</label>
						<input
							type="text"
							value={lastName}
							onChange={(e) => setLastName(e.target.value)}
							className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-100"
						/>
					</div>
					<div className="space-y-2 md:col-span-2">
						<label className="text-sm font-bold text-gray-700">
							Email Address
						</label>
						<input
							type="email"
							value={userProfile?.email || ""}
							disabled
							className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-100 disabled:opacity-60"
						/>
					</div>
				</div>

				<button
					onClick={handleSave}
					className="w-full bg-red-500 text-white font-bold py-2.5 rounded-lg hover:bg-red-600 transition-colors"
				>
					Save Changes
				</button>
			</div>

			<div className="bg-white p-6 rounded-2xl shadow-sm">
				<h3 className="font-bold text-gray-800 mb-4">Preferences</h3>
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
								<BellRing size={20} />
							</div>
							<div>
								<p className="font-bold text-sm text-gray-800">
									Notifications
								</p>
								<p className="text-xs text-gray-400">
									Receive alerts about orders
								</p>
							</div>
						</div>
						<div className="w-12 h-6 bg-red-500 rounded-full relative cursor-pointer">
							<div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
						</div>
					</div>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="w-10 h-10 rounded-full bg-green-50 text-green-500 flex items-center justify-center">
								<CreditCard size={20} />
							</div>
							<div>
								<p className="font-bold text-sm text-gray-800">
									Payment Methods
								</p>
								<p className="text-xs text-gray-400">
									Manage your saved cards
								</p>
							</div>
						</div>
						<ChevronRight size={20} className="text-gray-400" />
					</div>
				</div>
			</div>
		</div>
	);
};

const PlaceholderView = ({ title }: { title: string }) => (
	<div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fade-in">
		<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-300 mb-6">
			<Grid size={40} />
		</div>
		<h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
		<p className="text-gray-400 max-w-sm">
			This page is currently under construction. Please check back later for
			updates!
		</p>
		<button className="mt-6 px-6 py-2 bg-red-500 text-white rounded-lg shadow-lg shadow-red-200 font-bold text-sm hover:bg-red-600 transition-colors">
			Go to Dashboard
		</button>
	</div>
);

// --- Main Dashboard Component ---

export default function Dashboard({ session }: { session: any }) {
	const [activeTab, setActiveTab] = useState("Dashboard");
	const [searchQuery, setSearchQuery] = useState("");

	// TRPC Queries
	const dishesQuery = trpc.getDishes.useQuery();
	const restaurantsQuery = trpc.getRestaurants.useQuery();
	const categoriesQuery = trpc.getCategories.useQuery();
	const offersQuery = trpc.getSpecialOffers.useQuery();
	const userOrdersQuery = trpc.getUserOrders.useQuery();
	const userProfileQuery = trpc.getUserProfile.useQuery();
	const walletQuery = trpc.getWalletBalance.useQuery();

	// Update profile mutation
	const updateProfileMutation = trpc.updateUserProfile.useMutation({
		onSuccess: () => {
			userProfileQuery.refetch();
			toast.success("Profile updated successfully!");
		},
		onError: (error: any) => {
			toast.error("Failed to update profile: " + error.message);
		},
	});

	const handleProfileUpdate = async (data: any) => {
		updateProfileMutation.mutate(data);
	};

	const renderContent = () => {
		switch (activeTab) {
			case "Dashboard":
				return (
					<DashboardView
						dishes={dishesQuery.data || []}
						restaurants={restaurantsQuery.data || []}
						dishesCat={[]}
						categoriesData={categoriesQuery.data || []}
						offersData={offersQuery.data || []}
					/>
				);
			case "Food Order":
				return (
					<FoodOrderView dishes={dishesQuery.data || []} />
				);
			case "Order History":
				return (
					<OrderHistoryView orders={userOrdersQuery.data || []} />
				);
			case "Setting":
				return (
					<SettingsView
						userProfile={userProfileQuery.data}
						onUpdateProfile={(data) => {
							updateProfileMutation.mutate(data);
						}}
					/>
				);
			default:
				return <PlaceholderView title={activeTab} />;
		}
	};

	const SidebarItem = ({
		icon,
		text,
		id,
		active = false,
	}: {
		icon: React.ReactNode;
		text: string;
		id: string;
		active?: boolean;
	}) => (
		<div
			onClick={() => setActiveTab(id)}
			className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all duration-200 group ${
				active
					? "bg-red-600 text-white shadow-lg shadow-red-200"
					: "text-gray-500 hover:bg-red-50 hover:text-red-600"
			}`}
		>
			<div
				className={`transition-transform duration-300 ${
					active ? "scale-110" : "group-hover:scale-110"
				}`}
			>
				{icon}
			</div>
			<span className="font-medium">{text}</span>
			{active && (
				<div className="ml-auto w-1.5 h-1.5 bg-white rounded-full"></div>
			)}
		</div>
	);

	const userFirstName = userProfileQuery.data?.firstName || session?.user?.name?.split(" ")[0] || "User";

	return (
		<div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
			{/* Left Sidebar */}
			<aside className="w-64 bg-white h-full flex flex-col justify-between p-6 border-r border-gray-100 max-lg:hidden">
				<div>
					<div className="flex items-center gap-2 mb-10 px-2">
						<div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-red-200">
							<Utensils size={24} />
						</div>
						<h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">
							Tomato
						</h1>
					</div>

					<nav className="space-y-2">
						<SidebarItem
							id="Dashboard"
							icon={<LayoutDashboard size={20} />}
							text="Dashboard"
							active={activeTab === "Dashboard"}
						/>
						<SidebarItem
							id="Food Order"
							icon={<ShoppingBag size={20} />}
							text="Food Order"
							active={activeTab === "Food Order"}
						/>
						<SidebarItem
							id="Apps"
							icon={<Grid size={20} />}
							text="Apps"
							active={activeTab === "Apps"}
						/>
						<SidebarItem
							id="Chats"
							icon={<MessageSquare size={20} />}
							text="Chats"
							active={activeTab === "Chats"}
						/>
						<SidebarItem
							id="Order History"
							icon={<FileText size={20} />}
							text="Order History"
							active={activeTab === "Order History"}
						/>
						<SidebarItem
							id="Bills"
							icon={<Wallet size={20} />}
							text="Bills"
							active={activeTab === "Bills"}
						/>
						<SidebarItem
							id="Setting"
							icon={<Settings size={20} />}
							text="Setting"
							active={activeTab === "Setting"}
						/>
					</nav>
				</div>

				<div className="bg-linear-to-br from-red-500 to-orange-500 rounded-2xl p-4 text-white relative overflow-hidden mt-6 shadow-xl shadow-red-100">
					<div className="absolute top-0 right-0 w-20 h-20 bg-white opacity-10 rounded-full -mr-10 -mt-10"></div>
					<div className="absolute bottom-0 left-0 w-16 h-16 bg-white opacity-10 rounded-full -ml-8 -mb-8"></div>
					<div className="relative z-10 flex flex-col items-center text-center">
						<div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mb-3">
							<MessageCircle size={20} />
						</div>
						<p className="text-sm font-medium mb-3">
							Have any problems? Try to contact Customer Support!
						</p>
						<button className="bg-white text-red-600 text-sm font-bold py-2 px-6 rounded-lg w-full shadow-sm hover:shadow-md transition-shadow">
							Contact Us
						</button>
					</div>
				</div>
			</aside>

			{/* Main Content */}
			<main className="flex-1 overflow-y-auto">
				<div className="p-8">
					{/* Header */}
					<header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
						<div>
							<h2 className="text-2xl font-bold text-gray-800">
								Hello, {userFirstName}
							</h2>
						</div>

						<div className="flex items-center gap-6">
							<div className="relative flex-1 md:w-80">
								<Search
									className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
									size={20}
								/>
								<input
									type="text"
									placeholder="Search"
									className="w-full bg-white pl-10 pr-4 py-2.5 rounded-full border-none shadow-sm focus:ring-2 focus:ring-red-100 outline-none transition-shadow"
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
								/>
							</div>

							<div className="flex items-center gap-4">
								<button className="p-2.5 bg-white rounded-full text-gray-500 hover:text-red-600 shadow-sm relative transition-transform hover:scale-110">
									<Bell size={20} />
									<span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse"></span>
								</button>
								<button className="p-2.5 bg-white rounded-full text-gray-500 hover:text-red-600 shadow-sm transition-transform hover:scale-110">
									<MessageSquare size={20} />
								</button>
								<div className="flex items-center gap-3 pl-2 bg-white p-1.5 rounded-full shadow-sm pr-4 cursor-pointer hover:bg-gray-50 transition-colors">
									<img
										src={
											userProfileQuery.data?.image ||
											"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80"
										}
										alt="Profile"
										className="w-8 h-8 rounded-full object-cover"
									/>
									<div className="hidden md:block">
										<p className="text-xs font-bold text-gray-800">
											{userFirstName}
										</p>
										<p className="text-[10px] text-gray-500">
											{session?.user?.email || "user@example.com"}
										</p>
									</div>
									<ChevronDown size={14} className="text-gray-400" />
								</div>
							</div>
						</div>
					</header>

					{/* Dynamic Content */}
					{renderContent()}
				</div>
			</main>

			{/* Right Sidebar */}
			<aside className="w-80 bg-white h-full border-l border-gray-100 hidden 2xl:flex flex-col p-6 overflow-y-auto">
				{/* Balance Card */}
				<div className="mb-8">
					<div className="flex justify-between items-center mb-4">
						<h3 className="text-xl font-bold text-gray-800">My Balance</h3>
					</div>
					{walletQuery.isLoading ? (
						<div className="bg-gray-200 rounded-2xl p-6 h-40 animate-pulse"></div>
					) : (
						<div className="bg-linear-to-br from-orange-400 to-red-500 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg shadow-red-100 group">
							<div className="absolute -top-10 -right-10 w-32 h-32 bg-white opacity-10 rounded-full group-hover:scale-125 transition-transform duration-700"></div>
							<div className="absolute bottom-0 left-0 w-full h-1/2 bg-linear-to-t from-black/10 to-transparent"></div>

							<p className="text-red-100 text-sm font-medium mb-1">Balance</p>
							<h2 className="text-3xl font-bold mb-6">
								${parseFloat(walletQuery.data?.balance || "0").toFixed(2)}
							</h2>

							<div className="flex gap-3 relative z-10">
								<button className="flex-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg py-2 px-3 text-sm font-bold flex items-center justify-center gap-2 hover:bg-white/30 transition-colors">
									<ArrowUpCircle size={16} /> Top Up
								</button>
								<button className="flex-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg py-2 px-3 text-sm font-bold flex items-center justify-center gap-2 hover:bg-white/30 transition-colors">
									<ArrowRightLeft size={16} /> Transfer
								</button>
							</div>
						</div>
					)}
				</div>

				{/* Checkout Summary */}
				<div className="mt-auto border-t border-dashed border-gray-200 pt-4">
					<div className="flex justify-between mb-2 text-sm">
						<span className="text-gray-500">Service</span>
						<span className="font-bold text-gray-800">$130.12</span>
					</div>
					<div className="flex justify-between mb-4 text-sm">
						<span className="text-gray-500">Tax (10%)</span>
						<span className="font-bold text-gray-800">$11.12</span>
					</div>
					<div className="flex justify-between mb-6 text-lg">
						<span className="font-bold text-gray-800">Total</span>
						<span className="font-bold text-red-600">$140.24</span>
					</div>

					<button className="w-full bg-linear-to-r from-red-500 to-orange-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-red-200 hover:shadow-red-300 transform hover:-translate-y-0.5 transition-all">
						Checkout
					</button>
				</div>
			</aside>
		</div>
	);
}
