import crypto from "node:crypto";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const CSRF_COOKIE = "csrfToken";

export const createCsrfToken = () => crypto.randomBytes(32).toString("hex");

export const setCsrfCookie = (res, token = createCsrfToken()) => {
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
  return token;
};

const safeEqual = (left, right) => {
  if (!left || !right || left.length !== right.length) return false;
  return crypto.timingSafeEqual(Buffer.from(left), Buffer.from(right));
};

export const csrfProtection = ({ isAllowedOrigin }) => (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();

  if (
    req.path === "/api/auth/login" ||
    req.path === "/api/auth/forgot-password" ||
    req.path === "/api/auth/reset-password"
  ) {
    return next();
  }

  if (req.path.endsWith("/telegram/webhook")) return next();

  const origin = req.get("origin");
  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ success: false, message: "Origin is not allowed" });
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get("x-csrf-token");
  if (!safeEqual(cookieToken, headerToken)) {
    return res.status(403).json({ success: false, message: "Invalid CSRF token" });
  }

  return next();
};

export const issueCsrfToken = (req, res) => {
  const token = req.cookies?.[CSRF_COOKIE] || createCsrfToken();
  setCsrfCookie(res, token);
  return res.json({ success: true, csrfToken: token });
};
