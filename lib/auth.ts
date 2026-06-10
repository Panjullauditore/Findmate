import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

class CustomAuthError extends CredentialsSignin {
  constructor(message: string) {
    super();
    this.code = message;
  }
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      username: string | null;
      email: string;
      name?: string | null;
      image?: string | null;
    }
  }

  interface User {
    id: string;
    role?: string;
    username?: string | null;
    fullName?: string | null;
    isBanned?: boolean;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new CustomAuthError("Email and password are required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.password) {
          throw new CustomAuthError("Invalid credentials");
        }

        if (!user.emailVerified) {
          throw new CustomAuthError("Please verify your email to log in");
        }

        if (user.isBanned) {
          throw new CustomAuthError("Your account has been suspended");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          throw new CustomAuthError("Invalid credentials");
        }

        return {
          id: user.id,
          email: user.email!,
          name: user.fullName || user.username,
          image: user.image,
          role: user.role,
          username: user.username,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email! },
        });

        if (!existingUser) {
          await prisma.user.create({
            data: {
              email: user.email!,
              fullName: user.name,
              image: user.image,
              emailVerified: new Date(),
              username: null,
              accounts: {
                create: {
                  type: account.type,
                  provider: account.provider,
                  providerAccountId: account.providerAccountId,
                  access_token: account.access_token,
                  refresh_token: account.refresh_token,
                  expires_at: account.expires_at,
                  token_type: account.token_type,
                  scope: account.scope,
                  id_token: account.id_token as string | undefined,
                },
              },
            },
          });
        } else if (existingUser.isBanned) {
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session: updateSession }) {
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email! },
          select: { id: true, role: true, username: true, image: true },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.username = dbUser.username;
          token.picture = dbUser.image;
        }
      }

      // When session is updated via update() call from client
      if (trigger === "update" && updateSession) {
        if (updateSession.image !== undefined) token.picture = updateSession.image;
        if (updateSession.username !== undefined) token.username = updateSession.username;
      }

      // On page refresh, re-fetch image from DB
      if (trigger === "update" && !updateSession) {
        try {
          const freshUser = await prisma.user.findUnique({
            where: { id: token.id as string },
            select: { image: true },
          });
          if (freshUser) {
            token.picture = freshUser.image;
          }
        } catch {}
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.username = token.username as string | null;
        session.user.image = token.picture as string | null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
});
