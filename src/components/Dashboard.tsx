import { useState } from "react";
import { ReviewInput } from "./ReviewInput";
import { ReviewList } from "./ReviewList";
import { AnalysisResults } from "./AnalysisResults";
import { Id } from "../../convex/_generated/dataModel";

export function Dashboard() {
  const [selectedReviewId, setSelectedReviewId] = useState<Id<"reviews"> | null>(null);
  const [activeTab, setActiveTab] = useState<"input" | "history">("input");

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Review Insights Dashboard</h1>
        <p className="text-gray-600">Analyze customer reviews and generate actionable insights</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Panel - Input & History */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="border-b border-gray-100">
              <nav className="flex">
                <button
                  onClick={() => setActiveTab("input")}
                  className={`flex-1 px-6 py-4 text-sm font-medium ${
                    activeTab === "input"
                      ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  New Analysis
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={`flex-1 px-6 py-4 text-sm font-medium ${
                    activeTab === "history"
                      ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  History
                </button>
              </nav>
            </div>

            <div className="p-6">
              {activeTab === "input" ? (
                <ReviewInput onReviewCreated={setSelectedReviewId} />
              ) : (
                <ReviewList 
                  selectedReviewId={selectedReviewId}
                  onSelectReview={setSelectedReviewId} 
                />
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Results */}
        <div className="lg:col-span-2">
          <AnalysisResults reviewId={selectedReviewId} />
        </div>
      </div>
    </div>
  );
}
