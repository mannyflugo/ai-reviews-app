import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface ReviewInputProps {
  onReviewCreated: (reviewId: Id<"reviews">) => void;
}

export function ReviewInput({ onReviewCreated }: ReviewInputProps) {
  const [inputMethod, setInputMethod] = useState<"text" | "file" | "url">("text");
  const [reviewText, setReviewText] = useState("");
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const saveReview = useMutation(api.reviews.saveReview);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reviewText.trim()) {
      toast.error("Please enter some review content");
      return;
    }

    setIsLoading(true);
    
    try {
      const reviewId = await saveReview({
        content: reviewText,
        source: inputMethod,
        originalData: inputMethod === "url" ? url : undefined,
      });
      
      onReviewCreated(reviewId);
      setReviewText("");
      setUrl("");
      toast.success("Review saved successfully!");
    } catch (error) {
      toast.error("Failed to save review");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setReviewText(content);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Input Method</h3>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setInputMethod("text")}
            className={`p-3 text-sm font-medium rounded-lg border transition-colors ${
              inputMethod === "text"
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            Text
          </button>
          <button
            onClick={() => setInputMethod("file")}
            className={`p-3 text-sm font-medium rounded-lg border transition-colors ${
              inputMethod === "file"
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            File
          </button>
          <button
            onClick={() => setInputMethod("url")}
            className={`p-3 text-sm font-medium rounded-lg border transition-colors ${
              inputMethod === "url"
                ? "bg-blue-50 border-blue-200 text-blue-700"
                : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            URL
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {inputMethod === "text" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Review Content
            </label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Paste your customer reviews here..."
              className="w-full h-32 px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              required
            />
          </div>
        )}

        {inputMethod === "file" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload File (CSV, TXT, DOC)
            </label>
            <input
              type="file"
              accept=".csv,.txt,.doc,.docx"
              onChange={handleFileUpload}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {reviewText && (
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full h-32 px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mt-4"
                placeholder="File content will appear here..."
              />
            )}
          </div>
        )}

        {inputMethod === "url" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                E-commerce URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/product-page"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> URL scraping is simulated. Please paste the reviews in the text area below.
              </p>
            </div>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Paste the reviews from the URL here..."
              className="w-full h-32 px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              required
            />
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !reviewText.trim()}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? "Saving..." : "Save Review"}
        </button>
      </form>
    </div>
  );
}
