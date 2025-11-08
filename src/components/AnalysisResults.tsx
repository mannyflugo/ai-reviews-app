import { useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface AnalysisResultsProps {
  reviewId: Id<"reviews"> | null;
}

type AnalysisType = "response" | "analysis" | "marketing";

export function AnalysisResults({ reviewId }: AnalysisResultsProps) {
  const [loadingAnalysis, setLoadingAnalysis] = useState<AnalysisType | null>(null);
  
  const review = useQuery(api.reviews.getReview, reviewId ? { reviewId } : "skip");
  const analyses = useQuery(api.analysis.getAnalyses, reviewId ? { reviewId } : "skip") || [];
  const generateAnalysis = useAction(api.analysis.generateAnalysis);

  const handleGenerateAnalysis = async (type: AnalysisType) => {
    if (!reviewId) return;
    
    setLoadingAnalysis(type);
    try {
      await generateAnalysis({ reviewId, analysisType: type });
      toast.success("Analysis generated successfully!");
    } catch (error) {
      toast.error("Failed to generate analysis");
      console.error(error);
    } finally {
      setLoadingAnalysis(null);
    }
  };

  if (!reviewId) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Review</h3>
          <p className="text-gray-500">Choose a review from your history or create a new one to start analyzing.</p>
        </div>
      </div>
    );
  }

  const analysisTypes = [
    {
      id: "response" as const,
      name: "Review Response",
      description: "Generate professional replies",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
      color: "green"
    },
    {
      id: "analysis" as const,
      name: "Review Analysis",
      description: "Uncover customer insights",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: "blue"
    },
    {
      id: "marketing" as const,
      name: "Marketing Insights",
      description: "Create targeted campaigns",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      color: "purple"
    }
  ];

  const AnalysisCard = ({ type }: { type: typeof analysisTypes[0] }) => {
    const analysis = analyses.find(a => a.analysisType === type.id);
    const isLoading = loadingAnalysis === type.id;

    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className={`p-6 border-b border-gray-100 bg-${type.color}-50`}>
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 bg-${type.color}-100 rounded-lg flex items-center justify-center`}>
              <span className={`text-${type.color}-600`}>
                {type.icon}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{type.name}</h3>
              <p className="text-sm text-gray-600">{type.description}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {analysis ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-900">Generated Analysis</h4>
                <button
                  onClick={() => handleGenerateAnalysis(type.id)}
                  disabled={isLoading}
                  className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  Regenerate
                </button>
              </div>
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-gray-700 leading-relaxed text-sm">
                  {analysis.result}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="mb-4">
                <span className="text-gray-400">
                  {type.icon}
                </span>
              </div>
              <h4 className="text-md font-medium text-gray-900 mb-2">{type.name}</h4>
              <p className="text-gray-500 mb-6 text-sm">{type.description}</p>
              <button
                onClick={() => handleGenerateAnalysis(type.id)}
                disabled={isLoading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              >
                {isLoading ? (
                  <span className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    <span>Generating...</span>
                  </span>
                ) : (
                  "Generate Analysis"
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Review Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Review Content</h3>
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-gray-700 leading-relaxed">{review?.content}</p>
        </div>
      </div>

      {/* Analysis Cards */}
      <div className="space-y-6">
        {analysisTypes.map((type) => (
          <AnalysisCard key={type.id} type={type} />
        ))}
      </div>
    </div>
  );
}
