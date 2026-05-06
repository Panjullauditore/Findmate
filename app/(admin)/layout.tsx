import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { Gamepad2, Users, LayoutDashboard, ShieldAlert, Globe, MessageSquare } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { AdminReportNav } from "@/components/admin-report-nav";
import { AdminInboxNav } from "@/components/admin-inbox-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex h-screen bg-muted/10">
      <aside className="w-64 bg-background border-r flex flex-col">
        <div className="h-16 flex items-center px-6 border-b">
          <Link className="flex items-center gap-2" href="/admin">
            <Gamepad2 className="h-6 w-6 text-destructive" />
            <span className="font-bold text-xl tracking-tight text-destructive">
              Admin Panel
            </span>
          </Link>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
            <LayoutDashboard className="h-5 w-5 opacity-70" /> Dashboard
          </Link>
          <Link href="/admin/users" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
            <Users className="h-5 w-5 opacity-70" /> Manage Users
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
            <div className="h-10 w-10 rounded-full bg-destructive/20 flex items-center justify-center font-bold text-destructive">
              {session.user?.username?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{session.user?.username}</p>
              <p className="text-xs text-muted-foreground truncate">{session.user?.email}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
