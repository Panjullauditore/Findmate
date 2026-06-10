import { NextResponse } from "next/server";

// TEMPORARY: Show full GOOGLE_CLIENT_ID for debugging
// DELETE THIS FILE AFTER DEBUGGING
export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID || "(not set)";
  
  return NextResponse.json({
    GOOGLE_CLIENT_ID_FULL: clientId,
    GOOGLE_CLIENT_ID_LENGTH: clientId.length,
    // Show each character code to detect hidden characters
    GOOGLE_CLIENT_ID_CHAR_CODES: clientId.split("").map((c, i) => `${i}:${c}(${c.charCodeAt(0)})`).join(" "),
  });
}
