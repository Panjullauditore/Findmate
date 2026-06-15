"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Gamepad2, Globe } from "lucide-react";
import { AdminReportNav } from "./admin-report-nav";
import { AdminInboxNav } from "./admin-inbox-nav";

export function AdminDesktopNav() {
  const pathname = usePathname();

  const getLinkClass = (path: string) => {
    const isActive = pathname === path;
    return `flex items-center gap-3 px-3 py-2 text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-primary/10 text-primary border-l-4 border-primary rounded-r-md font-semibold pl-2 shadow-sm"
        : "text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
    }`;
  };

  return (
    <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
      <Link href="/admin" className={getLinkClass("/admin")}>
        <LayoutDashboard className="h-5 w-5 shrink-0" />
        <span>Dashboard</span>
      </Link>
      <Link href="/admin/users" className={getLinkClass("/admin/users")}>
        <Users className="h-5 w-5 shrink-0" />
        <span>Manage Users</span>
      </Link>
      <Link href="/admin/games" className={getLinkClass("/admin/games")}>
        <Gamepad2 className="h-5 w-5 shrink-0" />
        <span>Manage Games</span>
      </Link>
      <AdminReportNav />
      <Link href="/admin/global-chat" className={getLinkClass("/admin/global-chat")}>
        <Globe className="h-5 w-5 shrink-0" />
        <span>Global Chat Mod</span>
      </Link>
      <div className="pt-4 pb-2">
        <div className="px-3 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider">
          Player Apps
        </div>
      </div>
      <Link href="/admin/live-chat" className={getLinkClass("/admin/live-chat")}>
        <Globe className="h-5 w-5 shrink-0" />
        <span>Join Global Chat</span>
      </Link>
      <AdminInboxNav />
    </nav>
  );
}
