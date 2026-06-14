import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Gamepad2, Search, MessageSquare, Bell, User, LayoutDashboard, Globe, LogIn, LifeBuoy, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";
import { NotificationNavItem } from "@/components/notification-nav";
import { ChatNavItem } from "@/components/chat-nav";
import { MobileNav } from "@/components/mobile-nav";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PresenceProvider } from "@/components/presence-provider";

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
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <Link href="/dashboard">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground">
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Dashboard
            </Button>
          </Link>
          <Link href="/find">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground">
              <Search className="mr-3 h-5 w-5" />
              Find Teammates
            </Button>
          </Link>
          <Link href="/global-chat">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground">
              <Globe className="mr-3 h-5 w-5" />
              Global Chat
            </Button>
          </Link>

          {/* Protected nav items - show but indicate login required for guests */}
          {isGuest ? (
            <>
              <ChatNavItem isGuest={true} />
              <NotificationNavItem isGuest={true} />
              <Link href="/login?callbackUrl=/profile">
                <Button variant="ghost" className="w-full justify-start text-muted-foreground/50">
                  <User className="mr-3 h-5 w-5" />
                  Profile
                  <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded">Login</span>
                </Button>
              </Link>
              <Link href={`/login?callbackUrl=${encodeURIComponent(`/chat?user=${adminId}&isSupport=true`)}`}>
                <Button variant="ghost" className="w-full justify-start text-amber-500/70 hover:text-amber-500 hover:bg-amber-500/10">
                   <LifeBuoy className="mr-3 h-5 w-5" />
                  Contact Admin
                </Button>
              </Link>
            </>
          ) : (
            <>
              <ChatNavItem isGuest={false} />
              <NotificationNavItem isGuest={false} />
              <Link href="/profile">
                <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground">
                  <User className="mr-3 h-5 w-5" />
                  Profile
                </Button>
              </Link>
              <div className="pt-4 mt-2 border-t border-border/50">
                <Link href={`/chat?user=${adminId}&isSupport=true`}>
                  <Button variant="ghost" className="w-full justify-start text-amber-500 hover:text-amber-600 hover:bg-amber-500/10">
                    <LifeBuoy className="mr-3 h-5 w-5" />
                    Contact Admin
                  </Button>
                </Link>
              </div>
            </>
          )}
        </nav>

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
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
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
              </div>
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
          <div className="p-4 md:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
