"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutDashboard, Search, Globe, MessageSquare, Bell, LifeBuoy } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { useNotificationStore } from "@/store/notificationStore";

interface PlayerDesktopNavProps {
  isGuest: boolean;
  adminId?: string;
}

export function PlayerDesktopNav({ isGuest, adminId }: PlayerDesktopNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const unreadChatCount = useChatStore((s) => s.unreadCount);
  const unreadNotifCount = useNotificationStore((s) => s.unreadCount);

  const isSupportQuery = searchParams.get("isSupport") === "true";

  const getLinkClass = (isActive: boolean) => {
    return `flex items-center gap-3 px-3 py-2 text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-primary/10 text-primary border-l-4 border-primary rounded-r-md font-semibold pl-2 shadow-sm"
        : "text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
    }`;
  };

  return (
    <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
      {/* Dashboard */}
      <Link 
        href="/dashboard" 
        className={getLinkClass(pathname === "/dashboard")}
      >
        <LayoutDashboard className="h-5 w-5 shrink-0" />
        <span>Dashboard</span>
      </Link>

      {/* Find Teammates */}
      <Link 
        href="/find" 
        className={getLinkClass(pathname === "/find")}
      >
        <Search className="h-5 w-5 shrink-0" />
        <span>Find Teammates</span>
      </Link>

      {/* Global Chat */}
      <Link 
        href="/global-chat" 
        className={getLinkClass(pathname === "/global-chat")}
      >
        <Globe className="h-5 w-5 shrink-0" />
        <span>Global Chat</span>
      </Link>

      {/* Chat */}
      {isGuest ? (
        <Link 
          href="/login?callbackUrl=/chat" 
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground/50 hover:bg-muted rounded-md"
        >
          <MessageSquare className="h-5 w-5 shrink-0" />
          <span>Chat</span>
          <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">Login</span>
        </Link>
      ) : (
        <Link 
          href="/chat" 
          className={getLinkClass(pathname === "/chat" && !isSupportQuery)}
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

      {/* Notifications */}
      {isGuest ? (
        <Link 
          href="/login?callbackUrl=/notifications" 
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground/50 hover:bg-muted rounded-md"
        >
          <Bell className="h-5 w-5 shrink-0" />
          <span>Notifications</span>
          <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">Login</span>
        </Link>
      ) : (
        <Link 
          href="/notifications" 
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
            className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-primary/70 hover:text-primary hover:bg-primary/10 rounded-md"
          >
            <LifeBuoy className="h-5 w-5 shrink-0" />
            <span>Contact Admin</span>
          </Link>
        ) : (
          <Link 
            href={`/chat?user=${adminId}&isSupport=true`}
            className={getLinkClass(pathname === "/chat" && isSupportQuery)}
          >
            <LifeBuoy className="h-5 w-5 shrink-0" />
            <span>Contact Admin</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
