// Front-end origins allowed to call this API with cookies.
// Set ALLOWED_ORIGINS on Vercel as a comma-separated list, e.g.
//   https://rivo.vercel.app,https://hediyesezavaran.ir
// Local development (Vite on port 5173) is always allowed.
const DEV_ORIGIN = "http://localhost:5173";

export const allowedOrigins: string[] = Array.from(
  new Set(
    [DEV_ORIGIN, ...(process.env.ALLOWED_ORIGINS ?? "").split(",")]
      .map((o) => o.trim().replace(/\/$/, ""))
      .filter(Boolean),
  ),
);
