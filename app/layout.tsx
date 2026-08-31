import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import { GlobalPusher } from "@/components/global-pusher";

const outfit = Outfit({ subsets: ["latin"] });

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MaintenanceProvider } from "@/components/maintenance-provider";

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
  
  let isMaintenance = process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true";
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: "maintenance_mode" },
    });
    if (setting) {
      isMaintenance = setting.value === "true";
    }
  } catch (err) {
    console.error("Failed to fetch maintenance setting from DB:", err);
  }

  const isAdmin = session?.user?.role === "ADMIN";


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
          <MaintenanceProvider isMaintenance={isMaintenance} isAdmin={isAdmin}>
            {children}
          </MaintenanceProvider>
          <Toaster />
          <GlobalPusher />
        </Providers>
      </body>
    </html>
  );
}

