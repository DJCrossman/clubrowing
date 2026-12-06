import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type React from "react";
import { FeedbackDrawer } from "@/components/feedback-drawer";
import { AuthenticatedLayout } from "@/components/layouts";
import { Toaster } from "@/components/ui/sonner";
import { TRPCReactProvider } from "@/lib/trpc/Provider";
import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Club Rowing",
	description: "The Club Rowing app",
	icons: { icon: "/api/v1/organization/icon" },
};

export const viewport: Viewport = {
	viewportFit: "cover",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
			<body className="antialiased dark scheme-dark">
				<ClerkProvider>
					<TRPCReactProvider>
						<AuthenticatedLayout>
							{children}
							<FeedbackDrawer />
							<Toaster />
						</AuthenticatedLayout>
					</TRPCReactProvider>
				</ClerkProvider>
			</body>
		</html>
	);
}
