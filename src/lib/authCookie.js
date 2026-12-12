const TOKEN_COOKIE_NAME = "token";
const ONE_DAY_SECONDS = 60 * 60 * 24;

function isHttpsRequest(req) {
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();

  return forwardedProto === "https" || req.nextUrl.protocol === "https:";
}

/**
 * Sets the HTTP-only JWT authentication cookie with protocol-aware secure flag.
 */
export function setAuthCookie(response, req, token) {
  response.cookies.set(TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: "lax",
    maxAge: ONE_DAY_SECONDS,
    path: "/",
  });
}

/**
 * Clears the HTTP-only JWT authentication cookie.
 */
export function clearAuthCookie(response, req) {
  response.cookies.set(TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isHttpsRequest(req),
    sameSite: "lax",
    maxAge: 0,
    expires: new Date(0),
    path: "/",
  });
}
