"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Gamepad2, ShieldAlert, Activity, Globe, Star, ShieldBan } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { AdminMaintenanceCard } from "@/components/admin-maintenance-card";

interface AdminStats {
  stats: {
    totalUsers: number;
    bannedUsers: number;
    totalGames: number;
    pendingReports: number;
    totalReviews: number;
    totalGlobalMessages: number;
  };
  logs: {
    id: string;
    action: string;
    targetType: string;
    createdAt: string;
    admin: { username: string };
  }[];
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin/stats");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  if (isLoading) return <div className="p-8 text-muted-foreground">Loading admin data...</div>;

  const adminData: AdminStats = data?.data;

  const chartData = adminData ? [
    { name: "Users", count: adminData.stats.totalUsers },
    { name: "Banned", count: adminData.stats.bannedUsers },
    { name: "Games", count: adminData.stats.totalGames },
    { name: "Reports", count: adminData.stats.pendingReports },
    { name: "Reviews", count: adminData.stats.totalReviews },
  ] : [];

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 bg-muted/5 dark:bg-muted/10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent">
            System Overview
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">Monitor platform statistics and recent administrative actions.</p>
        </div>
        <div className="flex items-center gap-2 text-xs bg-muted/40 border border-border/50 px-3 py-1.5 rounded-full shrink-0 w-fit">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-muted-foreground font-medium">Command Center Active</span>
        </div>
      </div>

      {/* Temporarily hidden for thesis defense presentation. Un-comment after sidang skripsi:
      <AdminMaintenanceCard />
      */}

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {/* Card 1: Users */}
        <Card className="hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] hover:border-blue-500/30 transition-all duration-300 group relative overflow-hidden bg-background">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rounded-full bg-blue-500/5 group-hover:scale-150 transition-transform duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Total Users</CardTitle>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors duration-300">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-bold tracking-tight text-blue-500">{adminData?.stats.totalUsers || 0}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Registered members</p>
          </CardContent>
        </Card>

        {/* Card 2: Banned */}
        <Card className="hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:border-red-500/30 transition-all duration-300 group relative overflow-hidden bg-background">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rounded-full bg-red-500/5 group-hover:scale-150 transition-transform duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Banned</CardTitle>
            <div className="p-1.5 rounded-lg bg-red-500/10 text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors duration-300">
              <ShieldBan className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-bold tracking-tight text-red-500">{adminData?.stats.bannedUsers || 0}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Restricted accounts</p>
          </CardContent>
        </Card>

        {/* Card 3: Games */}
        <Card className="hover:shadow-[0_0_20px_rgba(168,85,247,0.15)] hover:border-purple-500/30 transition-all duration-300 group relative overflow-hidden bg-background">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rounded-full bg-purple-500/5 group-hover:scale-150 transition-transform duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Games</CardTitle>
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors duration-300">
              <Gamepad2 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-bold tracking-tight text-purple-500">{adminData?.stats.totalGames || 0}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Active categories</p>
          </CardContent>
        </Card>

        {/* Card 4: Reports */}
        <Card className="hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:border-amber-500/30 transition-all duration-300 group relative overflow-hidden bg-background">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rounded-full bg-amber-500/5 group-hover:scale-150 transition-transform duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Reports</CardTitle>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-bold tracking-tight text-amber-500">{adminData?.stats.pendingReports || 0}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Pending review</p>
          </CardContent>
        </Card>

        {/* Card 5: Reviews */}
        <Card className="hover:shadow-[0_0_20px_rgba(234,179,8,0.15)] hover:border-yellow-500/30 transition-all duration-300 group relative overflow-hidden bg-background">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rounded-full bg-yellow-500/5 group-hover:scale-150 transition-transform duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Reviews</CardTitle>
            <div className="p-1.5 rounded-lg bg-yellow-500/10 text-yellow-500 group-hover:bg-yellow-500 group-hover:text-white transition-colors duration-300">
              <Star className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-bold tracking-tight text-yellow-500">{adminData?.stats.totalReviews || 0}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Feedback given</p>
          </CardContent>
        </Card>

        {/* Card 6: Chat Msgs */}
        <Card className="hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:border-emerald-500/30 transition-all duration-300 group relative overflow-hidden bg-background">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rounded-full bg-emerald-500/5 group-hover:scale-150 transition-transform duration-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Chat Msgs</CardTitle>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300">
              <Globe className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-3xl font-bold tracking-tight text-emerald-500">{adminData?.stats.totalGlobalMessages || 0}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Global messages</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-5">
        <Card className="lg:col-span-3 bg-background border border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 border-b pb-4 text-lg font-bold">
              <Activity className="h-5 w-5 text-purple-500" />
              Platform Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[280px] md:h-[400px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={1} />
                    <stop offset="100%" stopColor="#a855f7" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(168, 85, 247, 0.05)' }}
                  contentStyle={{ backgroundColor: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)' }}
                />
                <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 bg-background border border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 border-b pb-4 text-lg font-bold">
              <Activity className="h-5 w-5 text-purple-500" />
              Recent Admin Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] md:h-[400px] pr-2">
              {adminData?.logs && adminData.logs.length > 0 ? (
                <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1px] before:bg-border/60">
                  {adminData.logs.map((log) => {
                    let bulletColor = "bg-muted";
                    let actionBadge = "";
                    if (log.action.includes("BAN") && !log.action.includes("UNBAN")) {
                      bulletColor = "bg-red-500 ring-red-500/20";
                      actionBadge = "bg-red-500/10 text-red-500 border-red-500/20";
                    } else if (log.action.includes("UNBAN")) {
                      bulletColor = "bg-green-500 ring-green-500/20";
                      actionBadge = "bg-green-500/10 text-green-500 border-green-500/20";
                    } else if (log.action.includes("GAME")) {
                      bulletColor = "bg-purple-500 ring-purple-500/20";
                      actionBadge = "bg-purple-500/10 text-purple-500 border-purple-500/20";
                    } else if (log.action.includes("REPORT")) {
                      bulletColor = "bg-amber-500 ring-amber-500/20";
                      actionBadge = "bg-amber-500/10 text-amber-500 border-amber-500/20";
                    }

                    return (
                      <div key={log.id} className="relative pl-8 flex flex-col gap-1.5 py-1">
                        <div className={`absolute left-1.5 top-2.5 h-3 w-3 rounded-full ring-4 ${bulletColor}`} />
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full w-fit shrink-0 font-mono border ${actionBadge}`}>
                            {log.action}
                          </span>
                          <span className="text-[10px] text-muted-foreground shrink-0 font-medium">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/90 font-medium">
                          <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-400">{log.admin.username}</span>{" "}
                          performed action on <span className="font-bold text-foreground">{log.targetType}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-20">
                  No recent activity logs found.
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
