"use client";
import React, { useState } from "react";
import { trpc } from "@/utils/trpc";
import { SkeletonLoader } from "@/components/dashboard/shared";
import { 
	Wallet, 
	ArrowUpCircle, 
	ArrowDownCircle, 
	ArrowRightLeft,
	CreditCard,
	Plus,
	History,
	TrendingUp,
	Gift,
	ChevronRight
} from "lucide-react";

export default function WalletPage() {
	const [showTopUp, setShowTopUp] = useState(false);
	const [topUpAmount, setTopUpAmount] = useState("");
	
	const walletQuery = trpc.getWalletBalance.useQuery();
	
	const balance = parseFloat(walletQuery.data?.balance || "0");
	
	// Demo transaction data
	const transactions = [
		{ id: 1, type: "credit", amount: 500, description: "Wallet Top Up", date: "2024-01-15", icon: ArrowUpCircle },
		{ id: 2, type: "debit", amount: 245, description: "Order #A1B2C3", date: "2024-01-14", icon: ArrowDownCircle },
		{ id: 3, type: "credit", amount: 50, description: "Cashback Reward", date: "2024-01-13", icon: Gift },
		{ id: 4, type: "debit", amount: 180, description: "Order #D4E5F6", date: "2024-01-12", icon: ArrowDownCircle },
		{ id: 5, type: "credit", amount: 100, description: "Referral Bonus", date: "2024-01-10", icon: Gift },
	];

	const quickAmounts = [100, 200, 500, 1000];

	if (walletQuery.isLoading) {
		return (
			<div className="animate-fade-in">
				<h2 className="text-2xl font-bold text-gray-800 mb-6">My Wallet</h2>
				<SkeletonLoader count={3} />
			</div>
		);
	}

	return (
		<div className="animate-fade-in">
			<h2 className="text-2xl font-bold text-gray-800 mb-6">My Wallet</h2>
			
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main Content */}
				<div className="lg:col-span-2 space-y-6">
					{/* Balance Card */}
					<div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white relative overflow-hidden">
						<div className="absolute -top-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full" />
						<div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-10 rounded-full -ml-16 -mb-16" />
						
						<div className="relative z-10">
							<div className="flex items-center gap-2 mb-2">
								<Wallet size={20} />
								<span className="text-orange-100 text-sm font-medium">Available Balance</span>
							</div>
							<h2 className="text-4xl font-bold mb-6">₹{balance.toFixed(2)}</h2>
							
							<div className="flex gap-3">
								<button
									onClick={() => setShowTopUp(true)}
									className="flex-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl py-3 px-4 font-semibold flex items-center justify-center gap-2 hover:bg-white/30 transition-colors"
								>
									<Plus size={18} />
									Add Money
								</button>
								<button className="flex-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl py-3 px-4 font-semibold flex items-center justify-center gap-2 hover:bg-white/30 transition-colors">
									<ArrowRightLeft size={18} />
									Transfer
								</button>
							</div>
						</div>
					</div>
					
					{/* Top Up Modal */}
					{showTopUp && (
						<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
							<div className="flex justify-between items-center mb-4">
								<h3 className="font-bold text-gray-800">Add Money to Wallet</h3>
								<button
									onClick={() => setShowTopUp(false)}
									className="text-gray-400 hover:text-gray-600"
								>
									✕
								</button>
							</div>
							
							<div className="mb-4">
								<label className="block text-sm font-medium text-gray-700 mb-2">Enter Amount</label>
								<div className="relative">
									<span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
									<input
										type="number"
										value={topUpAmount}
										onChange={(e) => setTopUpAmount(e.target.value)}
										placeholder="0.00"
										className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
									/>
								</div>
							</div>
							
							<div className="flex gap-2 mb-4">
								{quickAmounts.map((amount) => (
									<button
										key={amount}
										onClick={() => setTopUpAmount(amount.toString())}
										className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
											topUpAmount === amount.toString()
												? "border-orange-500 bg-orange-50 text-orange-600"
												: "border-gray-200 text-gray-600 hover:bg-gray-50"
										}`}
									>
										₹{amount}
									</button>
								))}
							</div>
							
							<button className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
								Proceed to Pay
							</button>
						</div>
					)}
					
					{/* Transaction History */}
					<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
						<div className="flex justify-between items-center mb-4">
							<h3 className="font-bold text-gray-800 flex items-center gap-2">
								<History size={20} className="text-orange-500" />
								Transaction History
							</h3>
							<button className="text-orange-500 text-sm font-medium hover:underline">
								View All
							</button>
						</div>
						
						<div className="space-y-3">
							{transactions.map((tx) => (
								<div
									key={tx.id}
									className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors"
								>
									<div className="flex items-center gap-3">
										<div className={`w-10 h-10 rounded-full flex items-center justify-center ${
											tx.type === "credit" ? "bg-green-100" : "bg-red-100"
										}`}>
											<tx.icon size={20} className={tx.type === "credit" ? "text-green-600" : "text-red-600"} />
										</div>
										<div>
											<h4 className="font-medium text-gray-800">{tx.description}</h4>
											<p className="text-xs text-gray-400">
												{new Date(tx.date).toLocaleDateString("en-IN", {
													day: "numeric",
													month: "short",
													year: "numeric",
												})}
											</p>
										</div>
									</div>
									<span className={`font-semibold ${
										tx.type === "credit" ? "text-green-600" : "text-red-600"
									}`}>
										{tx.type === "credit" ? "+" : "-"}₹{tx.amount}
									</span>
								</div>
							))}
						</div>
					</div>
				</div>
				
				{/* Sidebar */}
				<div className="lg:col-span-1 space-y-6">
					{/* Quick Stats */}
					<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
						<h3 className="font-bold text-gray-800 mb-4">This Month</h3>
						
						<div className="space-y-4">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
										<ArrowUpCircle size={20} className="text-green-600" />
									</div>
									<span className="text-gray-600">Money In</span>
								</div>
								<span className="font-semibold text-green-600">+₹650</span>
							</div>
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
										<ArrowDownCircle size={20} className="text-red-600" />
									</div>
									<span className="text-gray-600">Money Out</span>
								</div>
								<span className="font-semibold text-red-600">-₹425</span>
							</div>
							<div className="flex items-center justify-between pt-3 border-t border-gray-100">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
										<TrendingUp size={20} className="text-orange-600" />
									</div>
									<span className="text-gray-600">Net</span>
								</div>
								<span className="font-semibold text-orange-600">+₹225</span>
							</div>
						</div>
					</div>
					
					{/* Linked Payment Methods */}
					<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
						<h3 className="font-bold text-gray-800 mb-4">Payment Methods</h3>
						
						<div className="space-y-3">
							<div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
								<div className="flex items-center gap-3">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<CreditCard size={20} className="text-blue-600" />
									</div>
									<div>
										<h4 className="font-medium text-gray-800">•••• 4242</h4>
										<p className="text-xs text-gray-400">Visa</p>
									</div>
								</div>
								<ChevronRight size={16} className="text-gray-400" />
							</div>
							
							<button className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:border-orange-300 hover:text-orange-500 transition-colors">
								<Plus size={16} />
								Add Payment Method
							</button>
						</div>
					</div>
					
					{/* Rewards */}
					<div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-6 text-white">
						<div className="flex items-center gap-2 mb-3">
							<Gift size={20} />
							<span className="font-semibold">Rewards</span>
						</div>
						<p className="text-sm text-purple-100 mb-4">
							You have earned 150 reward points! Redeem them for cashback.
						</p>
						<button className="w-full bg-white text-purple-600 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors">
							Redeem Points
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
