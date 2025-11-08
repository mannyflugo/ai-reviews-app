import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.CONVEX_OPENAI_BASE_URL,
  apiKey: process.env.CONVEX_OPENAI_API_KEY,
});

export const generateAnalysis = action({
  args: {
    reviewId: v.id("reviews"),
    analysisType: v.union(
      v.literal("response"), 
      v.literal("analysis"), 
      v.literal("marketing")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    const review = await ctx.runQuery(api.reviews.getReview, {
      reviewId: args.reviewId,
    });

    let prompt = "";
    
    switch (args.analysisType) {
      case "response":
        prompt = `Generate a professional, engaging response to this customer review. The response should be helpful, acknowledge their feedback, and foster customer satisfaction. Keep it concise but personalized.

Review: "${review.content}"

Response:`;
        break;
        
      case "analysis":
        prompt = `Analyze this customer review and provide voice-of-customer insights. Focus on:
1. Pain points mentioned
2. Emotional language used
3. Buying triggers identified
4. Decision-making questions
5. Objections or concerns

Review: "${review.content}"

Analysis:`;
        break;
        
      case "marketing":
        prompt = `Based on this customer review, create marketing insights including:
1. Customer persona profile
2. Key headlines that would resonate
3. Social media ad copy suggestions
4. SEO keywords to target
5. High-converting ad angles for this persona

Review: "${review.content}"

Marketing Insights:`;
        break;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert in customer experience and marketing analytics. Provide detailed, actionable insights based on customer reviews."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
    });

    const result = completion.choices[0].message.content || "";

    await ctx.runMutation(api.analysis.saveAnalysis, {
      reviewId: args.reviewId,
      analysisType: args.analysisType,
      result,
    });

    return result;
  },
});

export const saveAnalysis = mutation({
  args: {
    reviewId: v.id("reviews"),
    analysisType: v.union(
      v.literal("response"), 
      v.literal("analysis"), 
      v.literal("marketing")
    ),
    result: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    return await ctx.db.insert("analyses", {
      userId,
      reviewId: args.reviewId,
      analysisType: args.analysisType,
      result: args.result,
      createdAt: Date.now(),
    });
  },
});

export const getAnalyses = query({
  args: { reviewId: v.id("reviews") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    return await ctx.db
      .query("analyses")
      .withIndex("by_user_and_review", (q) => 
        q.eq("userId", userId).eq("reviewId", args.reviewId)
      )
      .collect();
  },
});
