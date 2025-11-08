import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const saveReview = mutation({
  args: {
    content: v.string(),
    source: v.union(v.literal("text"), v.literal("file"), v.literal("url")),
    originalData: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to save reviews");
    }

    return await ctx.db.insert("reviews", {
      userId,
      content: args.content,
      source: args.source,
      originalData: args.originalData,
      createdAt: Date.now(),
    });
  },
});

export const getUserReviews = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("reviews")
      .filter((q) => q.eq(q.field("userId"), userId))
      .order("desc")
      .take(20);
  },
});

export const getReview = query({
  args: { reviewId: v.id("reviews") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    const review = await ctx.db.get(args.reviewId);
    if (!review || review.userId !== userId) {
      throw new Error("Review not found");
    }

    return review;
  },
});
