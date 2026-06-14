import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Gamepad2, Users, LayoutDashboard, ShieldAlert, Globe, MessageSquare, Menu, BadgeCheck } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { AdminReportNav } from "@/components/admin-report-nav";
import { AdminInboxNav } from "@/components/admin-inbox-nav";
import { AdminMobileNav } from "@/components/admin-mobile-nav";
import { Logo } from "@/components/logo";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex h-screen bg-muted/10">
      {/* Desktop Sidebar — hidden on mobile */}
      <aside className="hidden md:flex w-64 bg-background border-r flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b">
          <Link className="flex items-center gap-2" href="/admin">
            <Logo size={24} className="h-6 w-6" />
            <span className="font-bold text-xl tracking-tight text-destructive">
              Admin Panel
            </span>
          </Link>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
            <LayoutDashboard className="h-5 w-5 opacity-70" /> Dashboard
          </Link>
          <Link href="/admin/users" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
            <Users className="h-5 w-5 opacity-70" /> Manage Users
          </Link>
          <Link href="/admin/games" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
            <Gamepad2 className="h-5 w-5 opacity-70" /> Manage Games
          </Link>
          <AdminReportNav />
          <Link href="/admin/global-chat" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
            <Globe className="h-5 w-5 opacity-70" /> Global Chat Mod
          </Link>
          <div className="pt-4 pb-2">
            <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Player Apps
            </div>
          </div>
          <Link href="/admin/live-chat" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
            <Globe className="h-5 w-5 opacity-70" /> Join Global Chat
          </Link>
          <AdminInboxNav />
        </nav>
        <div className="p-4 border-t space-y-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-10 w-10 rounded-full bg-destructive/20 flex items-center justify-center font-bold text-destructive shrink-0">
              {session.user?.username?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate flex items-center gap-1">
                <span className="bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent animate-text-shine">{session.user?.username}</span>
                <span className="flex shrink-0"><BadgeCheck className="h-5 w-5 text-white fill-blue-500" /></span>
              </p>
              <p className="text-xs text-muted-foreground truncate">{session.user?.email}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b flex items-center px-4 bg-background z-10 w-full relative">
          <div className="flex-1">
            <AdminMobileNav
              username={session.user?.username || "Admin"}
              email={session.user?.email || ""}
            />
          </div>
          <Link className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2" href="/admin">
            <Logo size={24} className="h-6 w-6" />
            <span className="font-bold text-lg tracking-tight text-destructive">
              Admin
            </span>
          </Link>
          <div className="flex-1" />
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
