// Where the app talks to the backend and loads uploaded images from.
//
// In production on Vercel, VITE_API_URL is left unset: the app calls /api on its
// own domain and vercel.json forwards those calls to the backend. Keeping one
// domain means the login cookie is first-party and works in every browser.
// In local development, .env.development points it at the backend on port 3000.
export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? "" : "http://localhost:3000");

// Uploadcare CDN for avatars and post images.
export const CDN_BASE: string =
  import.meta.env.VITE_CDN_URL || "https://1p5nep1spk.ucarecd.net";
