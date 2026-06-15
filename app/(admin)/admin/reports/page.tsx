"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldAlert, CheckCircle, XCircle, AlertTriangle, CheckSquare, Eye } from "lucide-react";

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
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PENDING" | "RESOLVED">("ALL");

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

  const totalReports = reports.length;
  const pendingCount = reports.filter((r) => r.status === "PENDING").length;
  const resolvedCount = reports.filter((r) => r.status === "RESOLVED" || r.status === "DISMISSED").length;

  const filteredReports = reports.filter((report) => {
    if (filterStatus === "ALL") return true;
    if (filterStatus === "RESOLVED") return report.status === "RESOLVED" || report.status === "DISMISSED";
    return report.status === filterStatus;
  });

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-muted/5 dark:bg-muted/10 flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mb-2" />
        <span className="text-sm text-muted-foreground">Loading reported logs...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-muted/5 dark:bg-muted/10">
      <div className="flex items-center gap-3">
        <ShieldAlert className="h-7 w-7 md:h-8 md:w-8 text-primary" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Reports Dashboard</h1>
          <p className="text-sm md:text-base text-muted-foreground">Review and handle moderation flags or community reports.</p>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Total Filed */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] hover:border-purple-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Reports Filed</p>
              <h3 className="text-2xl md:text-3xl font-black">{totalReports}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-inner">
              <ShieldAlert className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Needs Action */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(245,158,11,0.1)] hover:border-amber-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Needs Action</p>
              <h3 className="text-2xl md:text-3xl font-black text-amber-500">{pendingCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-inner">
              <AlertTriangle className="h-6 w-6 animate-bounce" />
            </div>
          </CardContent>
        </Card>

        {/* Handled Reports */}
        <Card className="relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.1)] hover:border-green-500/30">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Resolved / Dismissed</p>
              <h3 className="text-2xl md:text-3xl font-black text-green-500">{resolvedCount}</h3>
            </div>
            <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 shadow-inner">
              <CheckSquare className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-border gap-2">
        <button
          onClick={() => setFilterStatus("ALL")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all ${
            filterStatus === "ALL"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          All Reports ({totalReports})
        </button>
        <button
          onClick={() => setFilterStatus("PENDING")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all ${
            filterStatus === "PENDING"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Pending Action ({pendingCount})
        </button>
        <button
          onClick={() => setFilterStatus("RESOLVED")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all ${
            filterStatus === "RESOLVED"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Resolved Cases ({resolvedCount})
        </button>
      </div>

      {/* Reports List */}
      <div className="grid gap-4">
        {filteredReports.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed flex flex-col items-center justify-center">
            <CheckCircle className="h-12 w-12 text-green-500 opacity-40 mb-3" />
            <h3 className="text-base font-semibold">No reports to display</h3>
            <p className="text-xs mt-1">There are no reports matching this filter category.</p>
          </div>
        ) : (
          filteredReports.map((report) => (
            <Card
              key={report.id}
              className={`overflow-hidden shadow-md transition-all duration-300 hover:shadow-lg ${
                report.status === "PENDING"
                  ? "border-amber-500/20 hover:border-amber-500/40"
                  : "border-muted/30 hover:border-muted/50"
              }`}
            >
              <CardHeader className="bg-muted/20 pb-4 border-b border-border/40">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="text-base md:text-lg flex items-center gap-2 flex-wrap">
                      <span>Report on </span>
                      <strong className="text-foreground">{report.reported.username || "Account"}</strong>
                      {report.reported.isBanned && (
                        <Badge variant="destructive" className="text-[9px] px-1 h-4">BANNED</Badge>
                      )}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      Submitted by <span className="font-medium text-foreground">{report.reporter.username}</span> on {new Date(report.createdAt).toLocaleDateString()} at {new Date(report.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <Badge
                    variant={report.status === "PENDING" ? "default" : "secondary"}
                    className={`shrink-0 text-xs px-2 py-0.5 rounded-full ${
                      report.status === "PENDING"
                        ? "bg-amber-500 text-white hover:bg-amber-600"
                        : "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/10"
                    }`}
                  >
                    {report.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 md:p-6 bg-background">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <h4 className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Violation Reason</h4>
                      <Badge variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 border-red-500/10 font-semibold px-2 py-0.5 text-xs">
                        {report.reason}
                      </Badge>
                    </div>
                    <div>
                      <h4 className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Detailed Description</h4>
                      <p className="text-xs md:text-sm bg-muted/30 p-4 rounded-lg border border-border/40 italic text-muted-foreground">
                        "{report.description || "No description provided."}"
                      </p>
                    </div>
                    {report.handledBy && (
                      <div className="text-xs text-muted-foreground flex items-center gap-1.5 pt-1">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Closed & resolved by admin:</span>
                        <strong className="text-foreground">{report.handledBy.username}</strong>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 justify-center md:border-l md:pl-6 border-border/60">
                    {report.status === "PENDING" ? (
                      <>
                        <Button
                          variant="destructive"
                          className="w-full text-xs font-semibold h-9 shadow-sm"
                          onClick={() => handleAction.mutate({ id: report.id, action: "BAN" })}
                          disabled={handleAction.isPending}
                        >
                          <ShieldAlert className="mr-2 h-4 w-4" />
                          Ban User & Close
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full text-xs font-semibold h-9 bg-background"
                          onClick={() => handleAction.mutate({ id: report.id, action: "DISMISS" })}
                          disabled={handleAction.isPending}
                        >
                          <XCircle className="mr-2 h-4 w-4 text-muted-foreground" />
                          Dismiss Flag
                        </Button>
                      </>
                    ) : (
                      <div className="text-center text-xs text-muted-foreground flex flex-col items-center justify-center p-4">
                        <CheckCircle className="h-7 w-7 mb-2 text-green-500 fill-green-500/10" />
                        <span className="font-medium">Closed & Resolved</span>
                        <span className="text-[10px] mt-0.5 opacity-80">No actions required.</span>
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
