"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldAlert, CheckCircle, XCircle } from "lucide-react";

interface Report {
  id: string;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
  reporter: { username: string; email: string };
  reported: { username: string; email: string; isBanned: boolean };
  handledBy: { username: string } | null;
}

export default function AdminReportsPage() {
  const queryClient = useQueryClient();

  const { data: reportsRes, isLoading } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: async () => {
      const res = await fetch("/api/admin/reports");
      return res.json();
    },
  });

  const handleAction = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "BAN" | "DISMISS" }) => {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      if (!res.ok) throw new Error("Failed to process action");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
      toast.success("Report handled successfully");
    },
    onError: () => {
      toast.error("Failed to handle report");
    },
  });

  const reports: Report[] = reportsRes?.data || [];

  if (isLoading) {
    return <div>Loading reports...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Reports Dashboard</h1>
      </div>

      <div className="grid gap-4">
        {reports.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
            <ShieldAlert className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No reports yet</h3>
            <p>Your community is looking good!</p>
          </div>
        ) : (
          reports.map((report) => (
            <Card key={report.id} className="overflow-hidden">
              <CardHeader className="bg-muted/30 pb-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="min-w-0">
                    <CardTitle className="text-base md:text-lg flex items-center gap-2 flex-wrap">
                      Report against {report.reported.username}
                      {report.reported.isBanned && (
                        <Badge variant="destructive">BANNED</Badge>
                      )}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Submitted by {report.reporter.username} on {new Date(report.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge 
                    variant={report.status === "PENDING" ? "default" : report.status === "RESOLVED" ? "secondary" : "outline"}
                    className={`shrink-0 ${report.status === "PENDING" ? "bg-amber-500" : ""}`}
                  >
                    {report.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 md:p-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-1">Reason</h4>
                      <Badge variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20">{report.reason}</Badge>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-1">Description</h4>
                      <p className="text-sm bg-muted/50 p-4 rounded-md border italic">"{report.description}"</p>
                    </div>
                    {report.handledBy && (
                      <p className="text-sm text-muted-foreground">
                        Handled by Admin: <span className="font-medium text-foreground">{report.handledBy.username}</span>
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-3 justify-center md:border-l md:pl-6">
                    {report.status === "PENDING" ? (
                      <>
                        <Button 
                          variant="destructive" 
                          className="w-full"
                          onClick={() => handleAction.mutate({ id: report.id, action: "BAN" })}
                          disabled={handleAction.isPending}
                        >
                          <ShieldAlert className="mr-2 h-4 w-4" />
                          Ban User & Resolve
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => handleAction.mutate({ id: report.id, action: "DISMISS" })}
                          disabled={handleAction.isPending}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Dismiss Report
                        </Button>
                      </>
                    ) : (
                      <div className="text-center text-sm text-muted-foreground flex flex-col items-center">
                        <CheckCircle className="h-8 w-8 mb-2 text-green-500 opacity-50" />
                        This report has been closed.
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
