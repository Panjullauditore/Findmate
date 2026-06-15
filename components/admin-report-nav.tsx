"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePusherChat } from "@/hooks/use-pusher";
import { Badge } from "@/components/ui/badge";

import { usePathname } from "next/navigation";

export function AdminReportNav({ onClick }: { onClick?: () => void }) {
  const [count, setCount] = useState(0);
  const pathname = usePathname();
  const isActive = pathname === "/admin/reports";

  const { data } = useQuery({
    queryKey: ["admin-report-count"],
    queryFn: async () => {
      const res = await fetch("/api/admin/reports/count");
      return res.json();
    },
  });

  useEffect(() => {
    if (data?.data !== undefined) {
      setCount(data.data);
    }
  }, [data]);

  // Listen to new reports and resolutions
  usePusherChat("admin-reports", (event: any) => {
    if (event.type === "new-report") {
      setCount((prev) => prev + 1);
    } else if (event.type === "report-resolved") {
      setCount((prev) => Math.max(0, prev - 1));
    }
  });

  return (
    <Link 
      href="/admin/reports" 
      onClick={onClick}
      className={`flex items-center justify-between px-3 py-2 text-sm font-medium transition-all duration-200 ${
        isActive
          ? "bg-primary/10 text-primary border-l-4 border-primary rounded-r-md font-semibold pl-2 shadow-sm"
          : "text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
      }`}
    >
      <div className="flex items-center gap-3">
        <ShieldAlert className="h-5 w-5 shrink-0" /> 
        <span>Reports</span>
      </div>
      {count > 0 && (
        <Badge variant="destructive" className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full p-0">
          {count}
        </Badge>
      )}
    </Link>
  );
}
