import { NextResponse } from "next/server";

// TEMPORARY: Diagnostic endpoint to check env vars on Vercel
// DELETE THIS FILE AFTER DEBUGGING
export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID || "(not set)";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "(not set)";
  
  return NextResponse.json({
    // Only show first 20 and last 10 chars for security
    GOOGLE_CLIENT_ID: clientId.length > 30 
      ? `${clientId.slice(0, 20)}...${clientId.slice(-10)}` 
      : clientId,
    GOOGLE_CLIENT_SECRET: clientSecret.length > 10 
      ? `${clientSecret.slice(0, 8)}...${clientSecret.slice(-4)}` 
      : clientSecret,
    GOOGLE_CLIENT_ID_LENGTH: clientId.length,
    AUTH_URL: process.env.AUTH_URL || "(not set)",
    NEXTAUTH_URL: process.env.NEXTAUTH_URL || "(not set)",
  });
}
