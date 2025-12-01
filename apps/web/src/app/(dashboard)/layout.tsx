"use client";
import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { trpc } from "@/utils/trpc";
import { authClient } from "@/lib/auth-client";
import {
	LayoutDashboard,
	ShoppingBag,
	MessageSquare,
	FileText,
	Settings,
	Search,
	Bell,
	ChevronDown,
	MapPin,
	Utensils,
	Heart,
	Wallet,
	ArrowRightLeft,
	ArrowUpCircle,
	MessageCircle,
	ShoppingCart,
	Menu,
	X,
} from "lucide-react";
import Link from "next/link";

// Sidebar Item Component
const SidebarItem = ({
	icon,
	text,
	href,
	active = false,
	badge,
}: {
	icon: React.ReactNode;
	text: string;
	href: string;
	active?: boolean;
	badge?: number;
}) => (
	<Link
		href={href as any}
		className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all duration-200 group ${
			active
				? "bg-red-600 text-white shadow-lg shadow-red-200"
				: "text-gray-500 hover:bg-red-50 hover:text-red-600"
		}`}
	>
		<div
			className={`transition-transform duration-300 relative ${
				active ? "scale-110" : "group-hover:scale-110"
			}`}
		>
			{icon}
			{badge !== undefined && badge > 0 && (
				<span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
					{badge > 9 ? "9+" : badge}
				</span>
			)}
		</div>
		<span className="font-medium">{text}</span>
		{active && (
			<div className="ml-auto w-1.5 h-1.5 bg-white rounded-full"></div>
		)}
	</Link>
);

export default function DashboardLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const pathname = usePathname();
	const router = useRouter();
	const [searchQuery, setSearchQuery] = useState("");
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	
	const { data: session } = authClient.useSession();

	// Queries
	const userProfileQuery = trpc.getUserProfile.useQuery();
	const cartQuery = trpc.getCart.useQuery();
	const walletQuery = trpc.getWalletBalance.useQuery();

	const cartItemCount = cartQuery.data?.items?.length || 0;
	const userFirstName = userProfileQuery.data?.firstName || session?.user?.name?.split(" ")[0] || "User";

	const navItems = [
		{ id: "dashboard", icon: <LayoutDashboard size={20} />, text: "Dashboard", href: "/dashboard" },
		{ id: "food-order", icon: <ShoppingBag size={20} />, text: "Food Order", href: "/food-order" },
		{ id: "favorites", icon: <Heart size={20} />, text: "Favorites", href: "/favorites" },
		{ id: "cart", icon: <ShoppingCart size={20} />, text: "Cart", href: "/cart", badge: cartItemCount },
		{ id: "chats", icon: <MessageSquare size={20} />, text: "Chats", href: "/chats" },
		{ id: "orders", icon: <FileText size={20} />, text: "Order History", href: "/orders" },
		{ id: "wallet", icon: <Wallet size={20} />, text: "Wallet", href: "/wallet" },
		{ id: "settings", icon: <Settings size={20} />, text: "Settings", href: "/settings" },
	];

	const isActivePath = (href: string) => {
		if (href === "/dashboard") {
			return pathname === "/dashboard" || pathname === "/";
		}
		return pathname.startsWith(href);
	};

	return (
		<div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
			{/* Mobile Menu Overlay */}
			{mobileMenuOpen && (
				<div 
					className="fixed inset-0 bg-black/50 z-40 lg:hidden"
					onClick={() => setMobileMenuOpen(false)}
				/>
			)}

			{/* Left Sidebar */}
			<aside className={`
				fixed lg:relative w-64 bg-white h-full flex flex-col justify-between p-6 border-r border-gray-100 z-50
				transform transition-transform duration-300
				${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
			`}>
				<div>
					<div className="flex items-center justify-between mb-10 px-2">
						<Link href={"/dashboard" as any} className="flex items-center gap-2">
							<div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-red-200">
								<Utensils size={24} />
							</div>
							<h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">
								Tomato
							</h1>
						</Link>
						<button 
							className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
							onClick={() => setMobileMenuOpen(false)}
						>
							<X size={20} />
						</button>
					</div>

					<nav className="space-y-2">
						{navItems.map((item) => (
							<SidebarItem
								key={item.id}
								icon={item.icon}
								text={item.text}
								href={item.href}
								active={isActivePath(item.href)}
								badge={item.badge}
							/>
						))}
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
				<div className="p-4 md:p-8">
					{/* Header */}
					<header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
						<div className="flex items-center gap-4">
							<button 
								className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
								onClick={() => setMobileMenuOpen(true)}
							>
								<Menu size={24} />
							</button>
							<div>
								<h2 className="text-2xl font-bold text-gray-800">
									Hello, {userFirstName}
								</h2>
							</div>
						</div>

						<div className="flex items-center gap-4 md:gap-6">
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

							<div className="flex items-center gap-2 md:gap-4">
								<button className="p-2.5 bg-white rounded-full text-gray-500 hover:text-red-600 shadow-sm relative transition-transform hover:scale-110">
									<Bell size={20} />
									<span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse"></span>
								</button>
								<button className="hidden md:block p-2.5 bg-white rounded-full text-gray-500 hover:text-red-600 shadow-sm transition-transform hover:scale-110">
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
									<ChevronDown size={14} className="text-gray-400 hidden md:block" />
								</div>
							</div>
						</div>
					</header>

					{/* Page Content */}
					{children}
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

				{/* Quick Cart Preview */}
				{cartQuery.data?.items && cartQuery.data.items.length > 0 && (
					<div className="mb-8">
						<div className="flex justify-between items-center mb-4">
							<h3 className="text-xl font-bold text-gray-800">Cart Preview</h3>
							<Link href={"/cart" as any} className="text-red-500 text-sm font-medium hover:underline">
								View All
							</Link>
						</div>
						<div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-3">
							{cartQuery.data.items.slice(0, 3).map((item: any) => (
								<div key={item.id} className="flex items-center gap-3">
									<img
										src={item.dish?.image || "https://via.placeholder.com/40"}
										alt={item.dish?.name}
										className="w-10 h-10 rounded-lg object-cover"
									/>
									<div className="flex-1 min-w-0">
										<p className="text-sm font-medium text-gray-800 truncate">
											{item.dish?.name}
										</p>
										<p className="text-xs text-gray-500">x{item.quantity}</p>
									</div>
									<span className="text-sm font-bold text-gray-800">
										${(parseFloat(item.dish?.price || "0") * item.quantity).toFixed(2)}
									</span>
								</div>
							))}
							{cartQuery.data.items.length > 3 && (
								<p className="text-xs text-gray-400 text-center pt-2">
									+{cartQuery.data.items.length - 3} more items
								</p>
							)}
							<Link
								href={"/cart" as any}
								className="block w-full bg-red-500 text-white text-center font-bold py-2.5 rounded-xl hover:bg-red-600 transition-colors mt-3"
							>
								View Cart (${cartQuery.data?.total?.toFixed(2) || "0.00"})
							</Link>
						</div>
					</div>
				)}

				{/* Recent Activity */}
				<div>
					<h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
					<div className="space-y-3">
						<Link
							href={"/food-order" as any}
							className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
						>
							<div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
								<ShoppingBag size={20} className="text-red-500" />
							</div>
							<span className="font-medium text-gray-700">Browse Menu</span>
						</Link>
						<Link
							href={"/orders" as any}
							className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
						>
							<div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
								<FileText size={20} className="text-blue-500" />
							</div>
							<span className="font-medium text-gray-700">View Orders</span>
						</Link>
						<Link
							href={"/favorites" as any}
							className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
						>
							<div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
								<Heart size={20} className="text-pink-500" />
							</div>
							<span className="font-medium text-gray-700">My Favorites</span>
						</Link>
					</div>
				</div>
			</aside>
		</div>
	);
}
