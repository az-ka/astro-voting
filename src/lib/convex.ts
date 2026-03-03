import { ConvexClient } from "convex/browser";

// Pastikan variabel ini ada di .env.local dengan prefix PUBLIC_ agar bisa dibaca oleh browser
const convexUrl = import.meta.env.PUBLIC_CONVEX_URL;

if (!convexUrl) {
  throw new Error("PUBLIC_CONVEX_URL is not defined in your environment variables.");
}

export const convex = new ConvexClient(convexUrl);
