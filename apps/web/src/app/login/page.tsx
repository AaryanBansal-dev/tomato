"use client";

import SignInForm from "@/components/sign-in-form";
import SignUpForm from "@/components/sign-up-form";
import { UtensilsCrossed } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
	const [showSignIn, setShowSignIn] = useState(true);

	return (
		<div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
			<div className="hidden md:flex flex-col justify-center items-center bg-primary text-primary-foreground p-10">
				<div className="max-w-md text-center space-y-6">
					<div className="flex justify-center">
						<div className="bg-white/20 p-6 rounded-full backdrop-blur-sm">
							<UtensilsCrossed size={64} />
						</div>
					</div>
					<h1 className="text-4xl font-bold tracking-tight">Tomato</h1>
					<p className="text-lg text-primary-foreground/90">
						Delicious food delivered to your doorstep. Fresh, fast, and
						fantastic.
					</p>
				</div>
			</div>
			<div className="flex items-center justify-center p-6 bg-background">
				<div className="w-full max-w-md">
					<div className="md:hidden flex justify-center mb-8 text-primary">
						<UtensilsCrossed size={48} />
					</div>
					{showSignIn ? (
						<SignInForm onSwitchToSignUp={() => setShowSignIn(false)} />
					) : (
						<SignUpForm onSwitchToSignIn={() => setShowSignIn(true)} />
					)}
				</div>
			</div>
		</div>
	);
}
