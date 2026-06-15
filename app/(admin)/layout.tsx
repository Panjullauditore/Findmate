import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { AdminMobileNav } from "@/components/admin-mobile-nav";
import { AdminDesktopNav } from "@/components/admin-desktop-nav";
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
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
              Admin Panel
            </span>
          </Link>
        </div>
        <AdminDesktopNav />
        <div className="p-4 border-t space-y-2">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary shrink-0 border border-primary/20">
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
            <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
              Admin
            </span>
          </Link>
          <div className="flex-1" />
        </header>

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
          {children}
        </main>
      </div>
    </div>
  );
}
