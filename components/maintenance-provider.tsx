"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Maintenance } from "@/components/maintenance";

interface MaintenanceProviderProps {
  children: React.ReactNode;
  isMaintenance: boolean;
  isAdmin: boolean;
}

export function MaintenanceProvider({
  children,
  isMaintenance,
  isAdmin,
}: MaintenanceProviderProps) {
  const pathname = usePathname();

  // If maintenance mode is disabled or the user has ADMIN privileges, allow normal access
  if (!isMaintenance || isAdmin) {
    return <>{children}</>;
  }

  // Exclude auth-related routes, backend APIs, and static assets from being blocked
  const isExcluded =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes("favicon") ||
    pathname.includes("icon.png");

  if (isExcluded) {
    return <>{children}</>;
  }

  // Render the maintenance overlay/page
  return <Maintenance />;
}
