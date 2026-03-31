import { useState } from "react";
import { Layout } from "~/components/Layout";
import { Pagination } from "~/components/Pagination";
import { ReportForm } from "~/components/ReportForm";
import { ResultsHeader } from "~/components/ResultsHeader";
import { ResultsTable } from "~/components/ResultsTable";
import type { Route } from "./+types/report";

interface ReportResult {
  [key: string]: string | number;
}

interface PageInfo {
  currentPage: number;
  pageSize: number;
  totalItems: number;
}

export const meta: Route.MetaFunction = () => [
  { title: "Report - Report Generation System" },
  {
    name: "description",
    content: "Generate detailed reports with AI assistance",
  },
];

export default function ReportPage() {
  const [results, setResults] = useState<ReportResult[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo>({
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
  });

  const handleReportSubmit = (data: {
    results: ReportResult[];
    page_no: number;
    size: number;
  }) => {
    setResults(data.results);
    setPageInfo({
      currentPage: data.page_no,
      pageSize: data.size,
      totalItems: data.results.length,
    });
  };

  return (
    <Layout>
      <div className="max-w-6xl">
        {/* Report Form */}
        <ReportForm onSubmitSuccess={handleReportSubmit} />

        {/* Results Section */}
        {results.length > 0 && (
          <>
            <ResultsHeader count={results.length} />
            <ResultsTable rows={results} />
            <Pagination
              currentPage={pageInfo.currentPage}
              pageSize={pageInfo.pageSize}
              totalItems={pageInfo.totalItems}
            />
          </>
        )}
      </div>
    </Layout>
  );
}
