"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePusherChat } from "@/hooks/use-pusher";
import { Badge } from "@/components/ui/badge";

import { usePathname } from "next/navigation";

export function AdminInboxNav({ onClick }: { onClick?: () => void }) {
  const [count, setCount] = useState(0);
  const pathname = usePathname();
  const isActive = pathname === "/admin/inbox";

  const { data } = useQuery({
    queryKey: ["admin-inbox-count"],
    queryFn: async () => {
      const res = await fetch("/api/admin/inbox/count");
      return res.json();
    },
    refetchInterval: false,
  });

  useEffect(() => {
    if (data?.data !== undefined) {
      setCount(data.data);
    }
  }, [data]);

  // Listen for new support messages in real-time via Pusher
  usePusherChat("admin-inbox", (event: any) => {
    if (event.type === "new-support-message") {
      setCount((prev) => prev + 1);
    }
  });

  return (
    <Link 
      href="/admin/inbox" 
      onClick={onClick}
      className={`flex items-center justify-between px-3 py-2 text-sm font-medium transition-all duration-200 ${
        isActive
          ? "bg-primary/10 text-primary border-l-4 border-primary rounded-r-md font-semibold pl-2 shadow-sm"
          : "text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
      }`}
    >
      <div className="flex items-center gap-3">
        <MessageSquare className="h-5 w-5 shrink-0" /> 
        <span>Support Inbox</span>
      </div>
      {count > 0 && (
        <Badge variant="destructive" className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full p-0 px-1 text-[10px] font-bold animate-pulse">
          {count > 99 ? "99+" : count}
        </Badge>
      )}
    </Link>
  );
}
