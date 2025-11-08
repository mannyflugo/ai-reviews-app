# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an AI-powered Customer Review Insights Engine built with Convex (backend) and React + Vite (frontend). The application allows users to submit customer reviews and receive AI-generated insights including response suggestions, voice-of-customer analysis, and marketing recommendations using OpenAI's GPT-4o-mini.

## Development Commands

- `npm run dev` - Start both frontend and backend servers concurrently
- `npm run dev:frontend` - Start only the Vite frontend dev server (opens browser automatically)
- `npm run dev:backend` - Start only the Convex backend dev server
- `npm run build` - Build the frontend for production
- `npm run lint` - Run full typecheck and build validation (TypeScript on both frontend and backend, Convex dev --once, and Vite build)

## Architecture

### Backend (Convex)

The backend uses Convex, a serverless database and backend platform with real-time capabilities.

**Core Tables:**
- `reviews` - Stores customer reviews with source tracking (text/file/url)
- `analyses` - Stores AI-generated insights linked to reviews
- `users` (auth table) - Managed by Convex Auth with Password and Anonymous providers

**Key Backend Files:**
- `convex/schema.ts` - Database schema definition using `defineSchema` and `defineTable`
- `convex/reviews.ts` - Review CRUD operations (saveReview, getUserReviews, getReview)
- `convex/analysis.ts` - AI analysis generation and storage (generateAnalysis, saveAnalysis, getAnalyses)
- `convex/auth.ts` - Authentication setup using @convex-dev/auth with Password and Anonymous providers
- `convex/http.ts` - HTTP router (currently empty, using default auth routes)
- `convex/router.ts` - User-defined HTTP routes (separate from auth routes to prevent LLM modification)

**Analysis Types:**
The system generates three types of AI insights per review:
1. `"response"` - Professional customer response suggestions
2. `"analysis"` - Voice-of-customer insights (pain points, emotions, triggers)
3. `"marketing"` - Marketing recommendations (personas, headlines, ad copy, SEO)

**Authentication:**
- Uses Convex Auth (@convex-dev/auth) with both Password and Anonymous auth providers
- `getAuthUserId(ctx)` is used to get the authenticated user ID in queries/mutations/actions
- All data operations are user-scoped (reviews and analyses are tied to userId)

### Frontend (React + Vite)

**Component Structure:**
- `src/App.tsx` - Main app shell with header and authentication routing
- `src/components/Dashboard.tsx` - Main dashboard with tabbed interface (New Analysis / History)
- `src/components/ReviewInput.tsx` - Review submission form (supports text input, file upload, URL)
- `src/components/ReviewList.tsx` - List of user's past reviews
- `src/components/AnalysisResults.tsx` - Displays AI-generated insights for selected review
- `src/components/HomePage.tsx` - Landing page shown to unauthenticated users
- `src/SignInForm.tsx` - Authentication form
- `src/SignOutButton.tsx` - Sign-out button

**State Flow:**
- Dashboard manages `selectedReviewId` and `activeTab` state
- When a review is created or selected, its ID is passed to AnalysisResults
- AnalysisResults fetches and displays the review's AI-generated insights

### Convex Development Rules

**CRITICAL - Follow .cursor/rules/convex_rules.mdc:**
The repository includes comprehensive Convex development guidelines in `.cursor/rules/convex_rules.mdc`. Key rules include:

1. **Always use new function syntax** with explicit `args` and `returns` validators:
   ```typescript
   export const myQuery = query({
     args: { id: v.id("table") },
     returns: v.string(),
     handler: async (ctx, args) => { ... },
   });
   ```

2. **Never omit return validators** - Use `returns: v.null()` if function returns nothing

3. **Use proper function registration:**
   - Public API: `query`, `mutation`, `action`
   - Internal/private: `internalQuery`, `internalMutation`, `internalAction`

4. **Database queries:**
   - Avoid `.filter()` in queries - use `.withIndex()` with schema-defined indexes
   - Use `.unique()` for single document queries (throws if multiple matches)
   - Use `.order("desc")` or `.order("asc")` for ordering

5. **Actions with Node.js:**
   - Add `"use node";` at top of file if using Node.js built-in modules
   - Never use `ctx.db` inside actions (actions don't have direct DB access)
   - Use `ctx.runQuery` and `ctx.runMutation` to call queries/mutations from actions

6. **Index naming:** Include all fields in index name (e.g., `"by_user_and_review"` for `["userId", "reviewId"]`)

7. **TypeScript:**
   - Use `Id<"tableName">` type from `_generated/dataModel` for document IDs
   - Use `as const` for literal types in discriminated unions
   - Properly type `Record<KeyType, ValueType>` when using `v.record()`

## Environment Variables

The backend requires OpenAI API credentials:
- `CONVEX_OPENAI_API_KEY` - OpenAI API key
- `CONVEX_OPENAI_BASE_URL` - (Optional) Custom OpenAI base URL
- `CONVEX_SITE_URL` - Site URL for authentication

Environment variables are configured in the Convex dashboard or `.env.local` file.

## Deployment

This project is connected to Convex deployment `ardent-setter-398`. See the [Chef deployment docs](https://docs.convex.dev/chef) for production deployment guidance.

## Key Patterns

**User-scoped data:** All queries and mutations that access reviews or analyses must:
1. Get userId via `getAuthUserId(ctx)`
2. Check if userId exists (throw if not authenticated)
3. Filter/validate data belongs to the authenticated user

**AI Analysis workflow:**
1. User submits review → `saveReview` mutation stores it
2. User requests analysis → Frontend calls `generateAnalysis` action
3. Action fetches review via query, generates AI response via OpenAI
4. Action saves result via `saveAnalysis` mutation
5. Frontend fetches saved analyses via `getAnalyses` query

**Review sources:** Reviews track their origin with `source` field:
- `"text"` - Directly typed into textarea
- `"file"` - Uploaded from file
- `"url"` - Fetched from URL
