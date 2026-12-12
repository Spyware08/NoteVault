
import { NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import connectDB from "@/lib/mongoose";
import User from "@/models/user";
import jwt from "jsonwebtoken";
import { setAuthCookie } from "@/lib/authCookie";

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

const JWT_SECRET = process.env.JWT_SECRET;
const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

/**
 * Verifies either a GIS ID token (`credential`) or OAuth2 access token (`accessToken`)
 * against the configured Google OAuth client and returns normalized profile fields.
 */
async function verifyGoogleToken({ credential, accessToken }) {
  if (credential) {
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID,
    });

    return ticket.getPayload();
  }

  const tokenInfo = await client.getTokenInfo(accessToken);
  if (
    !tokenInfo ||
    (tokenInfo.aud !== GOOGLE_CLIENT_ID && tokenInfo.azp !== GOOGLE_CLIENT_ID)
  ) {
    throw new Error("Google token client mismatch");
  }

  const userInfoRes = await fetch(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!userInfoRes.ok) {
    throw new Error("Failed to fetch Google profile");
  }

  const userInfo = await userInfoRes.json();

  return {
    sub: userInfo.sub || tokenInfo.sub,
    email: userInfo.email,
    email_verified: userInfo.email_verified,
    name: userInfo.name,
    picture: userInfo.picture,
  };
}

export async function POST(req) {
  try {
    const { credential, accessToken } = await req.json();

    if (!credential && !accessToken) {
      return NextResponse.json(
        { message: "Google credential is required" },
        { status: 400 }
      );
    }

    if (!GOOGLE_CLIENT_ID || !JWT_SECRET) {
      return NextResponse.json(
        { message: "Authentication configuration missing" },
        { status: 500 }
      );
    }

    const payload = await verifyGoogleToken({ credential, accessToken });

    if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
      return NextResponse.json(
        { message: "Google email is not verified" },
        { status: 401 }
      );
    }

    await connectDB();

    const email = payload.email.toLowerCase();

    // Find existing user
    let user = await User.findOne({ email });

    if (!user) {
      // Create new Google user
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        googleId: payload.sub,
        image: payload.picture || "",
      });
    } else {
      // Link Google account to an existing email account
      if (!user.googleId) {
        user.googleId = payload.sub;
      }

      if (user.googleId !== payload.sub) {
        return NextResponse.json(
          { message: "Google account does not match" },
          { status: 401 }
        );
      }

      if (payload.picture) {
        user.image = payload.picture;
      }

      await user.save();
    }

    // Generate application JWT
    const token = jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
      },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Return same user structure as normal login
    const response = NextResponse.json(
      {
        message: "Google login successful",
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
        },
      },
      { status: 200 }
    );

    // Set HTTP-only authentication cookie
    setAuthCookie(response, req, token);

    return response;

  } catch (error) {
    console.error("Google Auth Error:", error);

    return NextResponse.json(
      { message: "Google authentication failed" },
      { status: 401 }
    );
  }
}
