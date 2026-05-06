"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePusherChat } from "@/hooks/use-pusher";
import { Badge } from "@/components/ui/badge";

export function AdminReportNav() {
  const [count, setCount] = useState(0);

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
    <Link href="/admin/reports" className="flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md hover:bg-muted text-foreground">
      <div className="flex items-center gap-3">
        <ShieldAlert className="h-5 w-5 opacity-70" /> 
        Reports
      </div>
      {count > 0 && (
        <Badge variant="destructive" className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full p-0">
          {count}
        </Badge>
      )}
    </Link>
  );
}
