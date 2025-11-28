import { redirect } from "next/navigation";
import Dashboard from "./dashboard";
import { headers, cookies } from "next/headers";
import { auth } from "@tomato/auth";

export default async function DashboardPage() {
	// Check for authentication session
	const headersList = await headers();
	const cookiesList = await cookies();
	
	// Retrieve session from auth API
	const session = await auth.api.getSession({
		headers: headersList,
	});

	// Authentication check: redirect to login if no session
	if (!session?.user) {
		redirect("/login");
	}

	// Check for auth cookies to verify user is authenticated
	const authCookie = cookiesList.get("auth") || cookiesList.get("better-auth.session_token");
	
	if (!authCookie) {
		redirect("/login");
	}

	return (
		<Dashboard session={session} />
	);
}
