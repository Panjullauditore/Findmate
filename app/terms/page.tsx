export const metadata = {
  title: "Terms of Service | FindMate",
  description: "Terms of Service for using FindMate.",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-6 space-y-8">
      <h1 className="text-4xl font-bold tracking-tight text-primary">Terms of Service</h1>
      <p className="text-sm text-muted-foreground">Last Updated: {new Date().toLocaleDateString()}</p>
      
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">1. Acceptance of Terms</h2>
        <p>
          By creating an account and using FindMate, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">2. User Accounts</h2>
        <p>
          You are responsible for maintaining the security of your account and your unique username. You must not use usernames that are offensive, impersonate others, or violate trademarks. FindMate reserves the right to suspend or ban accounts that violate community guidelines.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">3. Community Conduct</h2>
        <p>
          FindMate is built for gamers to connect. Harassment, hate speech, spam, and toxic behavior will not be tolerated. We reserve the right to review text interactions and reviews to ensure a safe environment.
        </p>
      </section>
      
      {/* Back button */}
      <div className="pt-8 text-center">
        <a href="/" className="text-primary hover:underline font-semibold">Return to Home</a>
      </div>
    </div>
  );
}
