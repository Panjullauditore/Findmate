import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Gamepad2, Users, Trophy, MessageSquare } from "lucide-react";
import { Particles } from "@/components/reactbits/particles";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="px-4 sm:px-6 lg:px-14 h-16 sm:h-20 flex items-center border-b sticky top-0 bg-background/80 backdrop-blur-md z-50">
        <Link className="flex items-center justify-center" href="#">
          <Logo size={32} className="h-7 w-7 sm:h-8 sm:w-8" />
          <span className="ml-2 text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
            FindMate
          </span>
        </Link>
        <nav className="ml-auto flex gap-2 sm:gap-4 md:gap-6 items-center">
          <Link className="hidden sm:inline text-sm font-medium hover:text-primary transition-colors" href="#features">
            Features
          </Link>
          <Link className="hidden sm:inline text-sm font-medium hover:text-primary transition-colors" href="#games">
            Games
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 sm:ml-4">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="sm:size-default">Log in</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="sm:size-default">Sign Up</Button>
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 lg:py-48 relative overflow-hidden">
          <Particles />
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:60px_60px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="absolute right-0 top-1/4 w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
          <div className="absolute left-0 bottom-1/4 w-[500px] h-[500px] bg-purple-500/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
          
          <div className="container px-4 md:px-6 relative z-10 mx-auto max-w-7xl">
            <div className="flex flex-col items-center space-y-8 text-center">
              <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
                🚀 The Ultimate Gamers Community
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                Find Your Perfect <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">Gaming Duo</span>
              </h1>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Connect with players who match your skill level, play style, and schedule.
                Dominate the leaderboards together in Valorant, Mobile Legends, and more.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full">
                    Start Finding Mates
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full">
                    Already have an account?
                  </Button>
                </Link>
              </div>
              <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-primary transition-colors underline underline-offset-4">
                Or browse as a guest →
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-20 bg-muted/30">
          <div className="container px-4 md:px-6 mx-auto max-w-7xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">Why Choose FindMate?</h2>
              <p className="text-muted-foreground text-lg">Everything you need to build your dream team.</p>
            </div>
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex flex-col items-center text-center space-y-4 p-6 bg-background rounded-2xl shadow-sm border transition-transform hover:-translate-y-1">
                <div className="p-4 bg-primary/10 rounded-full">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Smart Matchmaking</h3>
                <p className="text-muted-foreground">Find players based on exact criteria like rank, role preferences, and active hours.</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-4 p-6 bg-background rounded-2xl shadow-sm border transition-transform hover:-translate-y-1">
                <div className="p-4 bg-purple-500/10 rounded-full">
                  <MessageSquare className="h-8 w-8 text-purple-500" />
                </div>
                <h3 className="text-xl font-bold">Real-time Chat</h3>
                <p className="text-muted-foreground">Connect instantly with high-performance real-time messaging before you party up.</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-4 p-6 bg-background rounded-2xl shadow-sm border transition-transform hover:-translate-y-1 sm:col-span-2 lg:col-span-1">
                <div className="p-4 bg-blue-500/10 rounded-full">
                  <Trophy className="h-8 w-8 text-blue-500" />
                </div>
                <h3 className="text-xl font-bold">Community Reviews</h3>
                <p className="text-muted-foreground">Read and write reviews about teammates to build a non-toxic gaming environment.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Games Section */}
        <section id="games" className="w-full py-20">
          <div className="container px-4 md:px-6 mx-auto max-w-7xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-8">Supported Games</h2>
            <div className="flex flex-wrap justify-center gap-4 opacity-70">
              <div className="px-6 py-3 bg-secondary rounded-full font-medium">Valorant</div>
              <div className="px-6 py-3 bg-secondary rounded-full font-medium">Mobile Legends</div>
              <div className="px-6 py-3 bg-secondary rounded-full font-medium">PUBG Mobile</div>
              <div className="px-6 py-3 bg-secondary rounded-full font-medium">Dota 2</div>
              <div className="px-6 py-3 bg-secondary rounded-full font-medium">CS:GO</div>
              <div className="px-6 py-3 bg-secondary rounded-full font-medium">Apex Legends</div>
              <div className="px-6 py-3 bg-secondary rounded-full font-medium">Free Fire</div>
            </div>
          </div>
        </section>
      </main>
      
      {/* Footer */}
      <footer className="w-full py-6 bg-background border-t">
        <div className="container px-4 md:px-6 mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} FindMate. All rights reserved.
          </p>
          <nav className="flex gap-4 sm:gap-6 mt-4 sm:mt-0">
            <Link className="text-xs hover:underline underline-offset-4" href="/terms">
              Terms of Service
            </Link>
            <Link className="text-xs hover:underline underline-offset-4" href="/privacy">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
