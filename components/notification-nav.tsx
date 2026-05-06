"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNotificationStore } from "@/store/notificationStore";

export function NotificationNavItem({ isGuest }: { isGuest: boolean }) {
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  if (isGuest) {
    return (
      <Link href="/login?callbackUrl=/notifications">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground/50">
          <Bell className="mr-3 h-5 w-5" />
          Notifications
          <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded">Login</span>
        </Button>
      </Link>
    );
  }

  return (
    <Link href="/notifications">
      <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-foreground relative">
        <div className="relative mr-3">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 flex items-center justify-center text-[10px] font-bold text-white bg-red-500 rounded-full leading-none animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
        Notifications
      </Button>
    </Link>
  );
}
