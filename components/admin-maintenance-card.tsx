"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Wrench, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AdminMaintenanceCard() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-maintenance-status"],
    queryFn: async () => {
      const res = await fetch("/api/admin/maintenance");
      if (!res.ok) throw new Error("Failed to fetch maintenance status");
      return res.json();
    },
  });

  const mutation = useMutation({
    mutationFn: async (isMaintenance: boolean) => {
      const res = await fetch("/api/admin/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isMaintenance }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Failed to update maintenance mode");
      return json;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin-maintenance-status"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (data.isMaintenance) {
        toast.warning("Maintenance mode is now ACTIVE. Non-admin users are blocked.", {
          icon: <AlertTriangle className="h-4 w-4 text-amber-500" />,
        });
      } else {
        toast.success("Maintenance mode DEACTIVATED. Platform is live for all users.", {
          icon: <CheckCircle2 className="h-4 w-4 text-green-500" />,
        });
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update maintenance status");
    },
  });

  const isMaintenance = data?.isMaintenance ?? false;

  return (
    <Card className={`transition-all duration-300 border shadow-sm ${
      isMaintenance
        ? "bg-amber-500/10 border-amber-500/40 shadow-amber-500/10"
        : "bg-background border-border"
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-lg ${
              isMaintenance
                ? "bg-amber-500/20 text-amber-400"
                : "bg-primary/10 text-primary"
            }`}>
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                System Maintenance Mode
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : isMaintenance ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
                    ACTIVE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    OFF (Live)
                  </span>
                )}
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Toggle platform maintenance mode dynamically without server redeployment.
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Switch
              checked={isMaintenance}
              disabled={isLoading || mutation.isPending}
              onCheckedChange={(checked) => mutation.mutate(checked)}
              aria-label="Toggle system maintenance mode"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 text-xs text-muted-foreground leading-relaxed">
        {isMaintenance ? (
          <p className="text-amber-400/90 font-medium">
            ⚠️ <strong>Notice:</strong> Maintenance mode is currently ON. Only users with <code>ADMIN</code> role can access dashboard and player features. All other users will see the Maintenance screen.
          </p>
        ) : (
          <p>
            Platform is operational. Activating maintenance mode will restrict access for regular players while keeping admin access functional.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
