import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface ReviewListProps {
  selectedReviewId: Id<"reviews"> | null;
  onSelectReview: (reviewId: Id<"reviews">) => void;
}

export function ReviewList({ selectedReviewId, onSelectReview }: ReviewListProps) {
  const reviews = useQuery(api.reviews.getUserReviews) || [];

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
        <p className="text-gray-500 text-sm">Start by adding your first review using the "New Analysis" tab.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reviews</h3>
      {reviews.map((review) => (
        <div
          key={review._id}
          onClick={() => onSelectReview(review._id)}
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            selectedReviewId === review._id
              ? "border-blue-200 bg-blue-50"
              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              review.source === "text" ? "bg-green-100 text-green-800" :
              review.source === "file" ? "bg-blue-100 text-blue-800" :
              "bg-purple-100 text-purple-800"
            }`}>
              {review.source.toUpperCase()}
            </span>
            <span className="text-xs text-gray-500">
              {new Date(review.createdAt).toLocaleDateString()}
            </span>
          </div>
          <p className="text-sm text-gray-700 line-clamp-3">
            {review.content.substring(0, 150)}
            {review.content.length > 150 && "..."}
          </p>
        </div>
      ))}
    </div>
  );
}
