"use client";
import React, { useState } from "react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";
import { SkeletonLoader } from "@/components/dashboard/shared";
import { 
	MapPin, 
	Plus, 
	Pencil, 
	Trash2, 
	Home,
	Briefcase,
	Users,
	Check,
	X,
	User,
	Mail,
	Phone,
	Shield,
	Bell,
	CreditCard,
	LogOut
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
	const router = useRouter();
	const { data: session } = authClient.useSession();
	const [activeTab, setActiveTab] = useState<"profile" | "addresses" | "notifications" | "security">("profile");
	
	const addressesQuery = trpc.getUserAddresses.useQuery();
	
	const [showAddressForm, setShowAddressForm] = useState(false);
	const [editingAddress, setEditingAddress] = useState<any>(null);
	const [addressForm, setAddressForm] = useState({
		label: "home",
		fullAddress: "",
		apartment: "",
		landmark: "",
		isDefault: false,
	});

	const createAddressMutation = trpc.createAddress.useMutation({
		onSuccess: () => {
			addressesQuery.refetch();
			setShowAddressForm(false);
			resetForm();
			toast.success("Address added successfully!");
		},
		onError: (error: any) => {
			toast.error("Failed to add address: " + error.message);
		},
	});

	const updateAddressMutation = trpc.updateAddress.useMutation({
		onSuccess: () => {
			addressesQuery.refetch();
			setShowAddressForm(false);
			setEditingAddress(null);
			resetForm();
			toast.success("Address updated!");
		},
		onError: (error: any) => {
			toast.error("Failed to update: " + error.message);
		},
	});

	const deleteAddressMutation = trpc.deleteAddress.useMutation({
		onSuccess: () => {
			addressesQuery.refetch();
			toast.success("Address deleted!");
		},
		onError: (error: any) => {
			toast.error("Failed to delete: " + error.message);
		},
	});

	const resetForm = () => {
		setAddressForm({
			label: "home",
			fullAddress: "",
			apartment: "",
			landmark: "",
			isDefault: false,
		});
	};

	const handleEditAddress = (address: any) => {
		setEditingAddress(address);
		setAddressForm({
			label: address.label || "home",
			fullAddress: address.fullAddress,
			apartment: address.apartment || "",
			landmark: address.landmark || "",
			isDefault: address.isDefault,
		});
		setShowAddressForm(true);
	};

	const handleSubmitAddress = () => {
		if (!addressForm.fullAddress) {
			toast.error("Please enter your full address");
			return;
		}
		if (editingAddress) {
			updateAddressMutation.mutate({ addressId: editingAddress.id, ...addressForm });
		} else {
			createAddressMutation.mutate(addressForm);
		}
	};

	const handleDeleteAddress = (addressId: string) => {
		if (confirm("Are you sure you want to delete this address?")) {
			deleteAddressMutation.mutate({ addressId });
		}
	};

	const handleLogout = async () => {
		await authClient.signOut();
		router.push("/login");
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

	const addresses = addressesQuery.data || [];

	const tabs = [
		{ key: "profile", label: "Profile", icon: User },
		{ key: "addresses", label: "Addresses", icon: MapPin },
		{ key: "notifications", label: "Notifications", icon: Bell },
		{ key: "security", label: "Security", icon: Shield },
	];

	return (
		<div className="animate-fade-in">
			<h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>
			
			<div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
				{/* Sidebar */}
				<div className="lg:col-span-1">
					<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
						<div className="space-y-1">
							{tabs.map((tab) => (
								<button
									key={tab.key}
									onClick={() => setActiveTab(tab.key as any)}
									className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
										activeTab === tab.key
											? "bg-orange-50 text-orange-600"
											: "text-gray-600 hover:bg-gray-50"
									}`}
								>
									<tab.icon size={18} />
									{tab.label}
								</button>
							))}
						</div>
						<div className="mt-4 pt-4 border-t border-gray-100">
							<button
								onClick={handleLogout}
								className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
							>
								<LogOut size={18} />
								Sign Out
							</button>
						</div>
					</div>
				</div>

				{/* Content */}
				<div className="lg:col-span-3">
					{/* Profile Tab */}
					{activeTab === "profile" && (
						<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
							<h3 className="font-bold text-gray-800 mb-6">Profile Information</h3>
							
							<div className="flex items-center gap-4 mb-6">
								<div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center text-2xl font-bold text-orange-600">
									{session?.user?.name?.charAt(0) || session?.user?.email?.charAt(0) || "U"}
								</div>
								<div>
									<h4 className="font-semibold text-gray-800">
										{session?.user?.name || "User"}
									</h4>
									<p className="text-gray-500 text-sm">{session?.user?.email}</p>
								</div>
							</div>
							
							<div className="space-y-4">
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
									<input
										type="text"
										defaultValue={session?.user?.name || ""}
										className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
									/>
								</div>
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
									<input
										type="email"
										defaultValue={session?.user?.email || ""}
										disabled
										className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
									/>
								</div>
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
									<input
										type="tel"
										placeholder="Enter phone number"
										className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
									/>
								</div>
								<button className="bg-orange-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-600">
									Save Changes
								</button>
							</div>
						</div>
					)}

					{/* Addresses Tab */}
					{activeTab === "addresses" && (
						<div className="space-y-4">
							<div className="flex justify-between items-center">
								<h3 className="font-bold text-gray-800">Saved Addresses</h3>
								<button
									onClick={() => {
										setEditingAddress(null);
										resetForm();
										setShowAddressForm(true);
									}}
									className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600"
								>
									<Plus size={16} />
									Add Address
								</button>
							</div>

							{showAddressForm && (
								<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
									<h4 className="font-semibold text-gray-800 mb-4">
										{editingAddress ? "Edit Address" : "Add New Address"}
									</h4>
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
										<div className="sm:col-span-2">
											<label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
											<div className="flex gap-2">
												{["home", "work", "other"].map((label) => (
													<button
														key={label}
														onClick={() => setAddressForm({ ...addressForm, label })}
														className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border ${
															addressForm.label === label
																? "border-orange-500 bg-orange-50 text-orange-600"
																: "border-gray-200 text-gray-600 hover:bg-gray-50"
														}`}
													>
														{getLabelIcon(label)}
														{label.charAt(0).toUpperCase() + label.slice(1)}
													</button>
												))}
											</div>
										</div>
										<div className="sm:col-span-2">
											<label className="block text-sm font-medium text-gray-700 mb-1">Full Address *</label>
											<input
												type="text"
												value={addressForm.fullAddress}
												onChange={(e) => setAddressForm({ ...addressForm, fullAddress: e.target.value })}
												placeholder="123 Main Street, Mumbai, Maharashtra 400001"
												className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
											/>
										</div>
										<div>
											<label className="block text-sm font-medium text-gray-700 mb-1">Apartment/Floor</label>
											<input
												type="text"
												value={addressForm.apartment}
												onChange={(e) => setAddressForm({ ...addressForm, apartment: e.target.value })}
												placeholder="Apt 4B, 2nd Floor"
												className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
											/>
										</div>
										<div>
											<label className="block text-sm font-medium text-gray-700 mb-1">Landmark</label>
											<input
												type="text"
												value={addressForm.landmark}
												onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
												placeholder="Near Central Mall"
												className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
											/>
										</div>
										<div className="sm:col-span-2 flex items-center gap-2">
											<input
												type="checkbox"
												id="isDefault"
												checked={addressForm.isDefault}
												onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
												className="w-4 h-4 rounded text-orange-500 focus:ring-orange-500"
											/>
											<label htmlFor="isDefault" className="text-sm text-gray-700">
												Set as default address
											</label>
										</div>
									</div>
									<div className="flex gap-2 mt-4">
										<button
											onClick={handleSubmitAddress}
											disabled={createAddressMutation.isPending || updateAddressMutation.isPending}
											className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 disabled:opacity-50"
										>
											<Check size={16} />
											{editingAddress ? "Update" : "Save"}
										</button>
										<button
											onClick={() => {
												setShowAddressForm(false);
												setEditingAddress(null);
												resetForm();
											}}
											className="flex items-center gap-2 bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200"
										>
											<X size={16} />
											Cancel
										</button>
									</div>
								</div>
							)}

							{addressesQuery.isLoading ? (
								<SkeletonLoader count={2} />
							) : addresses.length > 0 ? (
								<div className="space-y-3">
									{addresses.map((address: any) => (
										<div
											key={address.id}
											className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start"
										>
											<div className="flex gap-3">
												<div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
													address.label === "home" ? "bg-blue-100 text-blue-600" :
													address.label === "work" ? "bg-purple-100 text-purple-600" :
													"bg-gray-100 text-gray-600"
												}`}>
													{getLabelIcon(address.label || "other")}
												</div>
												<div>
													<div className="flex items-center gap-2">
														<h4 className="font-semibold text-gray-800 capitalize">
															{address.label || "Other"}
														</h4>
														{address.isDefault && (
															<span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
																Default
															</span>
														)}
													</div>
													<p className="text-gray-600 text-sm mt-1">
														{address.fullAddress}
													</p>
													{(address.apartment || address.landmark) && (
														<p className="text-gray-400 text-xs">
															{[address.apartment, address.landmark].filter(Boolean).join(" • ")}
														</p>
													)}
												</div>
											</div>
											<div className="flex gap-1">
												<button
													onClick={() => handleEditAddress(address)}
													className="p-2 text-gray-400 hover:text-orange-500"
												>
													<Pencil size={16} />
												</button>
												<button
													onClick={() => handleDeleteAddress(address.id)}
													className="p-2 text-gray-400 hover:text-red-500"
												>
													<Trash2 size={16} />
												</button>
											</div>
										</div>
									))}
								</div>
							) : !showAddressForm && (
								<div className="bg-white p-8 rounded-xl text-center">
									<div className="w-16 h-16 mx-auto mb-4 bg-orange-50 rounded-full flex items-center justify-center">
										<MapPin size={32} className="text-orange-300" />
									</div>
									<h4 className="font-semibold text-gray-800 mb-2">No addresses saved</h4>
									<p className="text-gray-500 text-sm">Add an address for faster checkout</p>
								</div>
							)}
						</div>
					)}

					{/* Notifications Tab */}
					{activeTab === "notifications" && (
						<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
							<h3 className="font-bold text-gray-800 mb-6">Notification Preferences</h3>
							
							<div className="space-y-4">
								{[
									{ key: "orders", label: "Order Updates", desc: "Get notified about your order status" },
									{ key: "promotions", label: "Promotions & Offers", desc: "Receive special deals and discounts" },
									{ key: "news", label: "News & Updates", desc: "Stay updated with new features" },
									{ key: "email", label: "Email Notifications", desc: "Receive updates via email" },
									{ key: "push", label: "Push Notifications", desc: "Get instant notifications on your device" },
								].map((item) => (
									<div key={item.key} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
										<div>
											<h4 className="font-medium text-gray-800">{item.label}</h4>
											<p className="text-gray-500 text-sm">{item.desc}</p>
										</div>
										<label className="relative inline-flex items-center cursor-pointer">
											<input type="checkbox" className="sr-only peer" defaultChecked />
											<div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
										</label>
									</div>
								))}
							</div>
						</div>
					)}

					{/* Security Tab */}
					{activeTab === "security" && (
						<div className="space-y-4">
							<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
								<h3 className="font-bold text-gray-800 mb-6">Change Password</h3>
								
								<div className="space-y-4 max-w-md">
									<div>
										<label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
										<input
											type="password"
											className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
										/>
									</div>
									<div>
										<label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
										<input
											type="password"
											className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
										/>
									</div>
									<div>
										<label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
										<input
											type="password"
											className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
										/>
									</div>
									<button className="bg-orange-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-600">
										Update Password
									</button>
								</div>
							</div>

							<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
								<h3 className="font-bold text-gray-800 mb-4">Connected Accounts</h3>
								<div className="space-y-3">
									<div className="flex items-center justify-between py-3 border-b border-gray-100">
										<div className="flex items-center gap-3">
											<div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
												<span className="text-red-600 font-bold">G</span>
											</div>
											<div>
												<h4 className="font-medium text-gray-800">Google</h4>
												<p className="text-gray-500 text-xs">Not connected</p>
											</div>
										</div>
										<button className="text-sm text-orange-500 font-medium hover:text-orange-600">
											Connect
										</button>
									</div>
								</div>
							</div>

							<div className="bg-red-50 rounded-xl p-6">
								<h3 className="font-bold text-red-800 mb-2">Danger Zone</h3>
								<p className="text-red-600 text-sm mb-4">
									Once you delete your account, there is no going back. Please be certain.
								</p>
								<button className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-600">
									Delete Account
								</button>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
