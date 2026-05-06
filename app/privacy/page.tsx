export const metadata = {
  title: "Privacy Policy | FindMate",
  description: "Privacy Policy for FindMate.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-6 space-y-8">
      <h1 className="text-4xl font-bold tracking-tight text-primary">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground">Last Updated: {new Date().toLocaleDateString()}</p>
      
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">1. Information We Collect</h2>
        <p>
          We collect basic profile information when you register, including your email address, username, and gaming preferences (games played, rank, preferred roles).
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">2. How We Use Your Data</h2>
        <p>
          Your data is solely used to facilitate matchmaking with other gamers and to provide core functionality of FindMate (e.g., chat, reputation). We do not sell your personal data to third parties.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">3. Data Security</h2>
        <p>
          We use industry-standard encryption to protect your passwords and sensitive information. Chat messages are stored securely but can be reviewed by administrators in case of reporting or moderation needs.
        </p>
      </section>
      
      {/* Back button */}
      <div className="pt-8 text-center">
        <a href="/" className="text-primary hover:underline font-semibold">Return to Home</a>
      </div>
    </div>
  );
}
