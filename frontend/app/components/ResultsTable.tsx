import { Card } from "./Card";

interface ResultRow {
  [key: string]: string | number;
}

interface ResultsTableProps {
  rows?: ResultRow[];
}

const mockData: ResultRow[] = [
  {
    id: 1,
    title: "Q1 Performance Analysis",
    category: "Analytics",
    status: "success",
    date: "2026-03-28",
  },
  {
    id: 2,
    title: "User Growth Metrics",
    category: "Marketing",
    status: "warning",
    date: "2026-03-27",
  },
  {
    id: 3,
    title: "System Health Check",
    category: "Operations",
    status: "info",
    date: "2026-03-26",
  },
];

export function ResultsTable({ rows = mockData }: ResultsTableProps) {
  if (!rows || rows.length === 0) {
    return (
      <Card className="mt-6">
        <div className="p-8 text-center text-gray-500">
          <p className="text-sm">
            No results yet. Generate a report to see data here.
          </p>
        </div>
      </Card>
    );
  }

  // Extract dynamic column names from the first row
  const columnNames = Object.keys(rows[0] || {});

  // Format cell value
  const formatCellValue = (value: string | number): string => {
    if (typeof value === "string") {
      // Try to parse as date
      const datePattern =
        /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/;
      if (datePattern.test(value)) {
        try {
          return new Date(value).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          });
        } catch {
          return value;
        }
      }
    }
    return String(value);
  };

  return (
    <Card className="mt-6 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead>
            <tr className="bg-gray-950 text-gray-400">
              {columnNames.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left text-xs font-semibold"
                >
                  {col.charAt(0).toUpperCase() +
                    col.slice(1).replace(/_/g, " ")}
                </th>
              ))}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={idx}
                className="border-b border-gray-800 hover:bg-gray-900 transition-colors"
              >
                {columnNames.map((col) => (
                  <td
                    key={`${idx}-${col}`}
                    className="px-4 py-3 text-xs text-gray-300 font-medium"
                  >
                    {formatCellValue(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
