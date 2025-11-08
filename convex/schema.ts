import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  reviews: defineTable({
    userId: v.id("users"),
    content: v.string(),
    source: v.union(v.literal("text"), v.literal("file"), v.literal("url")),
    originalData: v.optional(v.string()),
    createdAt: v.number(),
  }),
  
  analyses: defineTable({
    userId: v.id("users"),
    reviewId: v.id("reviews"),
    analysisType: v.union(
      v.literal("response"), 
      v.literal("analysis"), 
      v.literal("marketing")
    ),
    result: v.string(),
    createdAt: v.number(),
  }).index("by_user_and_review", ["userId", "reviewId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
