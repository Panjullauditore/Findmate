import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Gamepad2, Search, MessageSquare, Bell, User, LayoutDashboard, Globe, LogIn, LifeBuoy, BadgeCheck, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";
import { MobileNav } from "@/components/mobile-nav";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PresenceProvider } from "@/components/presence-provider";
import { PlayerDesktopNav } from "@/components/player-desktop-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const isGuest = !session;

  if (session && session.user) {
    if (!session.user.username) {
      redirect("/setup-profile");
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isBanned: true }
    });

    if (!user) {
      redirect("/login?error=" + encodeURIComponent("Your account has been deleted."));
    }

    if (user.isBanned) {
      redirect("/login?error=" + encodeURIComponent("Your account has been suspended by an administrator."));
    }
  }

  const adminUser = await prisma.user.findFirst({ where: { role: "ADMIN" }, select: { id: true } });
  const adminId = adminUser?.id;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <PresenceProvider />
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-muted/20">
        <div className="h-16 flex items-center px-6 border-b">
          <Link className="flex items-center gap-2" href="/dashboard">
            <Logo size={24} className="h-6 w-6" />
            <span className="font-bold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
              FindMate
            </span>
          </Link>
        </div>
        <PlayerDesktopNav isGuest={isGuest} adminId={adminId} />

        {/* Footer: Guest vs Logged-in */}
        <div className="mt-auto pt-4 space-y-4">
          <div className="flex items-center justify-between px-2">
            <span className="text-sm font-medium text-muted-foreground">Theme</span>
            <ThemeToggle />
          </div>

          {isGuest ? (
            <Link href="/login">
              <Button className="w-full" variant="default">
                <LogIn className="mr-2 h-4 w-4" />
                Log In to FindMate
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors group cursor-pointer">
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary shrink-0">
                  {session?.user?.username?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className="flex-1 overflow-hidden">
                  {session?.user?.role === "ADMIN" ? (
                    <>
                      <p className="text-sm font-medium truncate flex items-center gap-1">
                        <span className="bg-gradient-to-r from-purple-400 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent animate-text-shine">{session?.user?.username}</span>
                        <span className="flex shrink-0"><BadgeCheck className="h-5 w-5 text-white fill-blue-500" /></span>
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{session?.user?.email}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium truncate">{session?.user?.username}</p>
                      <p className="text-xs text-muted-foreground truncate">{session?.user?.email}</p>
                    </>
                  )}
                </div>
                <Settings className="h-4 w-4 text-muted-foreground opacity-60 group-hover:opacity-100 transition-opacity shrink-0" />
              </Link>
              <LogoutButton />
            </>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden h-16 border-b flex items-center px-4 bg-background z-10 w-full relative">
          <div className="flex-1">
            <MobileNav
              isGuest={isGuest}
              username={session?.user?.username || undefined}
              email={session?.user?.email || undefined}
              adminId={adminId}
            />
          </div>
          <Link className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2" href="/dashboard">
            <Logo size={24} className="h-6 w-6" />
            <span className="font-bold text-lg tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
              FindMate
            </span>
          </Link>
          <div className="flex-1 flex justify-end">
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto w-full bg-muted/20 dark:bg-muted/10 min-h-0">
          {children}
        </div>
      </main>
    </div>
  );
}
