import {
  faCheck,
  faExclamation,
  faFileExport,
  faMagic,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import axios from "axios";
import { useState } from "react";
import { Button } from "./Button";
import { Card, CardHeader } from "./Card";
import { Input } from "./Input";

interface ReportFormProps {
  onSubmitSuccess?: (data: {
    results: Record<string, string | number>[];
    page_no: number;
    size: number;
  }) => void;
}

export function ReportForm({ onSubmitSuccess }: ReportFormProps) {
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleGenerate = async () => {
    if (!question.trim()) {
      setFeedback({ type: "error", message: "Please enter a question" });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    try {
      const response = await axios.post("http://localhost:3000/api/report", {
        question: question.trim(),
      });

      if (response.status === 200) {
        setFeedback({
          type: "success",
          message: "Report generated successfully!",
        });
        onSubmitSuccess?.(response.data);
        setQuestion("");
      }
    } catch (error) {
      let errorMessage = "An error occurred while generating the report";

      if (axios.isAxiosError(error)) {
        if (error.response?.status === 400) {
          errorMessage = "Invalid input data. Please check your question.";
        } else if (error.response?.status === 404) {
          errorMessage =
            error.response.data?.message || "Data not found for this query.";
        } else if (error.response?.status === 500) {
          errorMessage =
            error.response.data?.message || "Server error. Please try again.";
        } else if (error.code === "ERR_NETWORK") {
          errorMessage =
            "Cannot connect to backend. Is the server running at http://localhost:3000?";
        }
      }

      setFeedback({
        type: "error",
        message: errorMessage,
      });
    } finally {
      setIsLoading(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleClear = () => {
    setQuestion("");
    setFeedback(null);
  };

  return (
    <Card>
      {/* Header */}
      <CardHeader
        icon={faFileExport}
        title="Generate Report"
        subtitle="Enter your question to generate a detailed report"
      />

      {/* Form Content */}
      <div className="p-8 space-y-4">
        {/* Textarea Input */}
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Enter your question here..."
          rows={5}
          disabled={isLoading}
        />

        {/* Feedback Message */}
        {feedback && (
          <div
            className={`p-3 rounded-lg flex items-center gap-2 text-xs ${
              feedback.type === "success"
                ? "bg-green-950 text-green-300 border border-green-900"
                : "bg-red-950 text-red-300 border border-red-900"
            }`}
          >
            <FontAwesomeIcon
              icon={feedback.type === "success" ? faCheck : faExclamation}
              className="w-3 h-3 flex-shrink-0"
            />
            {feedback.message}
          </div>
        )}

        {/* Button Row */}
        <div className="flex gap-2 justify-end pt-2">
          <Button
            variant="secondary"
            onClick={handleClear}
            disabled={isLoading}
          >
            Clear
          </Button>
          <Button
            variant="primary"
            icon={faMagic}
            onClick={handleGenerate}
            disabled={isLoading}
          >
            {isLoading ? "Generating..." : "Generate"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
