"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, Users, LayoutDashboard, Globe, Menu, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { AdminReportNav } from "@/components/admin-report-nav";
import { AdminInboxNav } from "@/components/admin-inbox-nav";
import { LogoutButton } from "@/components/logout-button";
import { Logo } from "@/components/logo";

interface AdminMobileNavProps {
  username: string;
  email: string;
}

export function AdminMobileNav({ username, email }: AdminMobileNavProps) {
  const pathname = usePathname();

  const isActive = (path: string) =>
    pathname === path ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground";

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle admin navigation menu</span>
          </Button>
        }
      />
      <SheetContent side="left" className="w-72 p-0 flex flex-col">
        <SheetTitle className="sr-only">Admin Navigation Menu</SheetTitle>
        <div className="h-16 flex items-center px-6 border-b">
          <Link className="flex items-center gap-2" href="/admin">
            <Logo size={24} className="h-6 w-6" />
            <span className="font-bold text-xl tracking-tight text-destructive">
              Admin Panel
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <Link href="/admin">
            <Button variant="ghost" className={`w-full justify-start ${isActive("/admin")}`}>
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Dashboard
            </Button>
          </Link>
          <Link href="/admin/users">
            <Button variant="ghost" className={`w-full justify-start ${isActive("/admin/users")}`}>
              <Users className="mr-3 h-5 w-5" />
              Manage Users
            </Button>
          </Link>
          <Link href="/admin/games">
            <Button variant="ghost" className={`w-full justify-start ${isActive("/admin/games")}`}>
              <Gamepad2 className="mr-3 h-5 w-5" />
              Manage Games
            </Button>
          </Link>
          <AdminReportNav />
          <Link href="/admin/global-chat">
            <Button variant="ghost" className={`w-full justify-start ${isActive("/admin/global-chat")}`}>
              <Globe className="mr-3 h-5 w-5" />
              Global Chat Mod
            </Button>
          </Link>

          <div className="pt-4 pb-2">
            <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Player Apps
            </div>
          </div>
          <Link href="/admin/live-chat">
            <Button variant="ghost" className={`w-full justify-start ${isActive("/admin/live-chat")}`}>
              <Globe className="mr-3 h-5 w-5" />
              Join Global Chat
            </Button>
          </Link>
          <AdminInboxNav />
        </nav>

        <div className="p-4 border-t space-y-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-10 w-10 rounded-full bg-destructive/20 flex items-center justify-center font-bold text-destructive shrink-0">
              {username?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{username}</p>
              <p className="text-xs text-muted-foreground truncate">{email}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </SheetContent>
    </Sheet>
  );
}
