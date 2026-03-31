interface ResultsHeaderProps {
  count?: number;
}

export function ResultsHeader({ count = 0 }: ResultsHeaderProps) {
  return (
    <div className="mt-8 mb-4 flex items-center justify-between">
      <h3 className="text-base font-semibold text-white">Results</h3>
      {count > 0 && (
        <span className="inline-flex items-center rounded-full bg-purple-950 px-3 py-1 text-xs font-medium text-purple-300 border border-purple-900">
          {count} item{count !== 1 ? "s" : ""} generated
        </span>
      )}
    </div>
  );
}
