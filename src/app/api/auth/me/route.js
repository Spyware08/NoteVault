import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export async function GET(req) {
  const token = req.cookies.get("token")?.value;

  if (!token || !JWT_SECRET) {
    return NextResponse.json({ user: null });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    return NextResponse.json({ user: decoded });
  } catch {
    return NextResponse.json({ user: null });
  }
}