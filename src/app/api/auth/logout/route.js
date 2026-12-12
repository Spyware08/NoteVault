import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/authCookie";

export async function POST(req) {
  const response = NextResponse.json({
    success: true,
    message: "Logout successful",
  });

  clearAuthCookie(response, req);

  return response;
}