import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Fungsi untuk membuat survey baru.
 * Hanya bisa dijalankan jika adminKey cocok dengan yang ada di server.
 */
export const createPoll = mutation({
  args: {
    question: v.string(),
    options: v.array(v.string()),
    adminKey: v.string(),
  },
  handler: async (ctx, args) => {
    // Ambil kunci rahasia dari environment variable Convex
    const secretKey = process.env.ADMIN_KEY || "rahasia123";

    if (args.adminKey !== secretKey) {
      throw new Error("Sandi Admin salah! Anda tidak diizinkan membuat survey.");
    }

    const pollId = await ctx.db.insert("polls", {
      question: args.question,
      options: args.options,
      createdAt: Date.now(),
    });

    return pollId;
  },
});

/**
 * Fungsi untuk mengambil satu survey beserta hasil votingnya secara real-time.
 */
export const getPoll = query({
  args: { pollId: v.id("polls") },
  handler: async (ctx, args) => {
    const poll = await ctx.db.get(args.pollId);
    if (!poll) return null;

    // Ambil semua suara untuk survey ini
    const votes = await ctx.db
      .query("votes")
      .withIndex("by_poll_and_identifier", (q) => q.eq("pollId", args.pollId))
      .collect();

    // Hitung total suara per pilihan (index)
    const results = poll.options.map((_, index) => {
      return votes.filter((v) => v.optionIndex === index).length;
    });

    return {
      ...poll,
      results,
      totalVotes: votes.length,
    };
  },
});

/**
 * Fungsi untuk memberikan suara (vote).
 * Mengecek apakah identifier (IP/Fingerprint) sudah pernah memilih di survey ini.
 */
export const castVote = mutation({
  args: {
    pollId: v.id("polls"),
    optionIndex: v.number(),
    identifier: v.string(),
  },
  handler: async (ctx, args) => {
    // Cek apakah identifier ini sudah pernah memilih di survey yang sama
    const existingVote = await ctx.db
      .query("votes")
      .withIndex("by_poll_and_identifier", (q) =>
        q.eq("pollId", args.pollId).eq("identifier", args.identifier)
      )
      .unique();

    if (existingVote) {
      throw new Error("Anda sudah memberikan suara untuk survey ini!");
    }

    await ctx.db.insert("votes", {
      pollId: args.pollId,
      optionIndex: args.optionIndex,
      identifier: args.identifier,
    });

    return { success: true };
  },
});
