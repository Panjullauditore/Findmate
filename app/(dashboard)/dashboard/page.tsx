import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gamepad2, Search, Zap, Globe, LogIn, MessageSquare, User } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();

  // Admin goes to admin panel
  if (session?.user?.role === "ADMIN") redirect("/admin");

  const isGuest = !session;

  // Fetch recent connections (accepted friends)
  let recentFriends: { id: string; username: string | null; image: string | null }[] = [];
  if (!isGuest && session?.user?.id) {
    const friendRequests = await prisma.friendRequest.findMany({
      where: {
        status: "ACCEPTED",
        OR: [
          { senderId: session.user.id },
          { receiverId: session.user.id },
        ],
      },
      orderBy: { updatedAt: "desc" },
      take: 6,
      include: {
        sender: { select: { id: true, username: true, image: true } },
        receiver: { select: { id: true, username: true, image: true } },
      },
    });

    recentFriends = friendRequests.map((f) =>
      f.senderId === session.user.id ? f.receiver : f.sender
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          {isGuest
            ? "Welcome to FindMate! Log in to unlock all features."
            : `Welcome back, ${session.user?.username}! Ready to dominate?`}
        </p>
      </div>

      {/* Guest Banner */}
      {isGuest && (
        <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/30">
          <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 md:p-6">
            <div>
              <h2 className="text-lg md:text-xl font-bold mb-1">You&apos;re browsing as a Guest</h2>
              <p className="text-sm text-muted-foreground">
                Create an account or log in to find teammates, chat, and get reviewed.
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto shrink-0">
              <Link href="/login" className="flex-1 sm:flex-none">
                <Button className="w-full sm:w-auto"><LogIn className="h-4 w-4 mr-2" /> Log In</Button>
              </Link>
              <Link href="/register" className="flex-1 sm:flex-none">
                <Button variant="outline" className="w-full sm:w-auto">Sign Up</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Find Teammates</CardTitle>
            <CardDescription>Search for players matching your skills</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mt-4">
              <Search className="h-8 w-8 text-primary opacity-50" />
              <Link href="/find">
                <Button>Search Now</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-500/5 border-purple-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Global Chat</CardTitle>
            <CardDescription>Join the community conversation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mt-4">
              <Globe className="h-8 w-8 text-purple-500 opacity-50" />
              <Link href="/global-chat">
                <Button variant="secondary">Join Chat</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {isGuest ? (
          <Card className="border-dashed">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-muted-foreground">Profile Setup</CardTitle>
              <CardDescription>Log in to update your gaming preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mt-4">
                <Gamepad2 className="h-8 w-8 text-muted-foreground opacity-30" />
                <Link href="/login?callbackUrl=/profile">
                  <Button variant="outline" disabled>Requires Login</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Profile Setup</CardTitle>
              <CardDescription>Update your gaming preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mt-4">
                <Gamepad2 className="h-8 w-8 text-muted-foreground opacity-50" />
                <Link href="/profile">
                  <Button variant="outline">Edit Profile</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      {!isGuest && (
        <>
          <h2 className="text-xl font-semibold mt-10 mb-4">Your Recent Connections</h2>
          {recentFriends.length === 0 ? (
            <div className="border border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-muted-foreground bg-muted/10">
              <p>No recent connections yet.</p>
              <p className="text-sm">Start looking for teammates to build your network!</p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {recentFriends.map((friend) => (
                <Card key={friend.id} className="hover:bg-muted/30 transition-colors">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden shrink-0">
                      {friend.image ? (
                        <img src={friend.image} alt={friend.username || ""} className="h-full w-full object-cover rounded-full" />
                      ) : (
                        <User className="h-6 w-6 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{friend.username}</p>
                      <p className="text-xs text-muted-foreground">Connected</p>
                    </div>
                    <Link href="/chat">
                      <Button size="sm" variant="outline" className="shrink-0">
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Chat
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
