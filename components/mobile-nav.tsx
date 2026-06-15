"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Bell, LayoutDashboard, Globe, LogIn, Menu, LifeBuoy, Settings, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { LogoutButton } from "@/components/logout-button";
import { Logo } from "@/components/logo";
import { useChatStore } from "@/store/chatStore";
import { useNotificationStore } from "@/store/notificationStore";

interface MobileNavProps {
  isGuest: boolean;
  username?: string;
  email?: string;
  adminId?: string;
}

export function MobileNav({ isGuest, username, email, adminId }: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const unreadChatCount = useChatStore((s) => s.unreadCount);
  const unreadNotifCount = useNotificationStore((s) => s.unreadCount);

  const getLinkClass = (isActive: boolean) => {
    return `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors w-full ${
      isActive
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
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        } 
      />
      <SheetContent side="left" className="w-72 p-0 flex flex-col">
        <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
        <div className="h-16 flex items-center px-6 border-b">
          <Link className="flex items-center gap-2" href="/dashboard" onClick={() => setOpen(false)}>
            <Logo size={24} className="h-6 w-6" />
            <span className="font-bold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
              FindMate
            </span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {/* Dashboard */}
          <Link 
            href="/dashboard" 
            onClick={() => setOpen(false)}
            className={getLinkClass(pathname === "/dashboard")}
          >
            <LayoutDashboard className="h-5 w-5 shrink-0" />
            <span>Dashboard</span>
          </Link>

          {/* Find Teammates */}
          <Link 
            href="/find" 
            onClick={() => setOpen(false)}
            className={getLinkClass(pathname === "/find")}
          >
            <Search className="h-5 w-5 shrink-0" />
            <span>Find Teammates</span>
          </Link>

          {/* Global Chat */}
          <Link 
            href="/global-chat" 
            onClick={() => setOpen(false)}
            className={getLinkClass(pathname === "/global-chat")}
          >
            <Globe className="h-5 w-5 shrink-0" />
            <span>Global Chat</span>
          </Link>

          {/* Chat Link */}
          {isGuest ? (
            <Link 
              href="/login?callbackUrl=/chat" 
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground/50 hover:bg-muted/50 rounded-md w-full"
            >
              <MessageSquare className="h-5 w-5 shrink-0" />
              <span>Chat</span>
              <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">Login</span>
            </Link>
          ) : (
            <Link 
              href="/chat" 
              onClick={() => setOpen(false)}
              className={getLinkClass(pathname === "/chat")}
            >
              <div className="relative flex items-center">
                <MessageSquare className="h-5 w-5 shrink-0" />
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 flex items-center justify-center text-[10px] font-bold text-white bg-blue-500 rounded-full leading-none animate-pulse">
                    {unreadChatCount > 9 ? "9+" : unreadChatCount}
                  </span>
                )}
              </div>
              <span>Chat</span>
            </Link>
          )}

          {/* Notifications Link */}
          {isGuest ? (
            <Link 
              href="/login?callbackUrl=/notifications" 
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground/50 hover:bg-muted/50 rounded-md w-full"
            >
              <Bell className="h-5 w-5 shrink-0" />
              <span>Notifications</span>
              <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">Login</span>
            </Link>
          ) : (
            <Link 
              href="/notifications" 
              onClick={() => setOpen(false)}
              className={getLinkClass(pathname === "/notifications")}
            >
              <div className="relative flex items-center">
                <Bell className="h-5 w-5 shrink-0" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 flex items-center justify-center text-[10px] font-bold text-white bg-red-500 rounded-full leading-none animate-pulse">
                    {unreadNotifCount > 9 ? "9+" : unreadNotifCount}
                  </span>
                )}
              </div>
              <span>Notifications</span>
            </Link>
          )}

          {/* Contact Admin */}
          <div className="pt-4 mt-2 border-t border-border/50">
            {isGuest ? (
              <Link 
                href={`/login?callbackUrl=${encodeURIComponent(`/chat?user=${adminId}&isSupport=true`)}`} 
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-primary/70 hover:text-primary hover:bg-primary/10 rounded-md w-full"
              >
                <LifeBuoy className="h-5 w-5 shrink-0" />
                <span>Contact Admin</span>
              </Link>
            ) : (
              <Link 
                href={`/chat?user=${adminId}&isSupport=true`} 
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors w-full ${
                  pathname.includes('/chat') && pathname !== '/chat'
                    ? "bg-muted text-foreground"
                    : "text-primary hover:text-primary/80 hover:bg-primary/10"
                }`}
              >
                <LifeBuoy className="h-5 w-5 shrink-0" />
                <span>Contact Admin</span>
              </Link>
            )}
          </div>
        </nav>

        <div className="p-4 border-t space-y-2">
          {isGuest ? (
            <Link href="/login" onClick={() => setOpen(false)}>
              <Button className="w-full" variant="default">
                <LogIn className="mr-2 h-4 w-4" />
                Log In to FindMate
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors group" onClick={() => setOpen(false)}>
                <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary shrink-0">
                  {username?.charAt(0).toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{username}</p>
                  <p className="text-xs text-muted-foreground truncate">{email}</p>
                </div>
                <Settings className="h-4 w-4 text-muted-foreground opacity-60 group-hover:opacity-100 transition-opacity shrink-0" />
              </Link>
              <LogoutButton />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
