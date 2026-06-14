import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import { GlobalPusher } from "@/components/global-pusher";

const outfit = Outfit({ subsets: ["latin"] });

import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "FindMate | Gaming Community",
  description: "Find your perfect gaming duo based on rank, schedule, and playstyle.",
  verification: {
    google: "IPugz53X1R03WR6oJ9Bj7aBXZZQkt0RgQRqSbI92_Z4",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="scroll-smooth"
    >
      <body className={`${outfit.className} min-h-screen bg-background antialiased flex flex-col`}>
        <Providers
          session={session}
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <GlobalPusher />
        </Providers>
      </body>
    </html>
  );
}
