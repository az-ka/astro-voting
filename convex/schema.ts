import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Tabel untuk menyimpan data utama survey
  polls: defineTable({
    question: v.string(),
    options: v.array(v.string()),
    createdAt: v.number(),
  }),

  // Tabel untuk menyimpan setiap suara yang masuk
  votes: defineTable({
    pollId: v.id("polls"),
    optionIndex: v.number(),
    // identifier bisa berupa hash IP atau fingerprint browser untuk anti-spam
    identifier: v.string(),
  }).index("by_poll_and_identifier", ["pollId", "identifier"]),
});
