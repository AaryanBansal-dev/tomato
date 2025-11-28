import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: any) {
	return (
		<div
			data-slot="skeleton"
			className={cn("bg-accent animate-pulse rounded-md", className)}
			{...(props as any)}
		/>
	);
}

export { Skeleton };
