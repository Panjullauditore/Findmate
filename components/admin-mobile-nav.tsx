"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, Users, LayoutDashboard, Globe, Menu } from "lucide-react";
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
  const [open, setOpen] = useState(false);

  const getLinkClass = (path: string) => {
    const active = pathname === path;
    return `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors w-full ${
      active
        ? "bg-muted text-foreground"
        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
    }`;
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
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
          <Link className="flex items-center gap-2" href="/admin" onClick={() => setOpen(false)}>
            <Logo size={24} className="h-6 w-6" />
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
              Admin Panel
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <Link 
            href="/admin" 
            onClick={() => setOpen(false)}
            className={getLinkClass("/admin")}
          >
            <LayoutDashboard className="h-5 w-5 shrink-0" />
            <span>Dashboard</span>
          </Link>
          <Link 
            href="/admin/users" 
            onClick={() => setOpen(false)}
            className={getLinkClass("/admin/users")}
          >
            <Users className="h-5 w-5 shrink-0" />
            <span>Manage Users</span>
          </Link>
          <Link 
            href="/admin/games" 
            onClick={() => setOpen(false)}
            className={getLinkClass("/admin/games")}
          >
            <Gamepad2 className="h-5 w-5 shrink-0" />
            <span>Manage Games</span>
          </Link>
          <AdminReportNav onClick={() => setOpen(false)} />
          <Link 
            href="/admin/global-chat" 
            onClick={() => setOpen(false)}
            className={getLinkClass("/admin/global-chat")}
          >
            <Globe className="h-5 w-5 shrink-0" />
            <span>Global Chat Mod</span>
          </Link>

          <div className="pt-4 pb-2">
            <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Player Apps
            </div>
          </div>
          <Link 
            href="/admin/live-chat" 
            onClick={() => setOpen(false)}
            className={getLinkClass("/admin/live-chat")}
          >
            <Globe className="h-5 w-5 shrink-0" />
            <span>Join Global Chat</span>
          </Link>
          <AdminInboxNav onClick={() => setOpen(false)} />
        </nav>

        <div className="p-4 border-t space-y-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary shrink-0 border border-primary/20">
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
