"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, Search, Bell, User, LayoutDashboard, Globe, LogIn, Menu, LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { NotificationNavItem } from "@/components/notification-nav";
import { ChatNavItem } from "@/components/chat-nav";
import { LogoutButton } from "@/components/logout-button";
import { Logo } from "@/components/logo";

interface MobileNavProps {
  isGuest: boolean;
  username?: string;
  email?: string;
  adminId?: string;
}

export function MobileNav({ isGuest, username, email, adminId }: MobileNavProps) {
  const pathname = usePathname();
  
  return (
    <Sheet>
      <SheetTrigger 
        render={
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        } 
      />
      <SheetContent side="left" className="w-72 p-0 flex flex-col">
        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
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
            <Button variant="ghost" className={`w-full justify-start ${pathname === '/dashboard' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Dashboard
            </Button>
          </Link>
          <Link href="/find">
            <Button variant="ghost" className={`w-full justify-start ${pathname === '/find' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              <Search className="mr-3 h-5 w-5" />
              Find Teammates
            </Button>
          </Link>
          <Link href="/global-chat">
            <Button variant="ghost" className={`w-full justify-start ${pathname === '/global-chat' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              <Globe className="mr-3 h-5 w-5" />
              Global Chat
            </Button>
          </Link>

          {isGuest ? (
            <>
              <ChatNavItem isGuest={true} />
              <NotificationNavItem isGuest={true} />
              <Link href="/login?callbackUrl=/profile">
                <Button variant="ghost" className={`w-full justify-start ${pathname === '/profile' ? 'bg-muted text-foreground' : 'text-muted-foreground/50 hover:text-foreground'}`}>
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
                <Button variant="ghost" className={`w-full justify-start ${pathname === '/profile' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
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

        <div className="p-4 border-t space-y-2">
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
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary shrink-0">
                  {username?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{username}</p>
                  <p className="text-xs text-muted-foreground truncate">{email}</p>
                </div>
              </div>
              <LogoutButton />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
