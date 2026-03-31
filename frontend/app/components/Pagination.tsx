import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface PaginationProps {
  currentPage?: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
}

export function Pagination({
  currentPage = 1,
  totalItems = 12,
  pageSize = 3,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange?.(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange?.(currentPage + 1);
    }
  };

  const handlePageClick = (page: number) => {
    onPageChange?.(page);
  };

  const pageNumbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, i) => i + 1,
  );

  return (
    <div className="mt-6 flex items-center justify-between px-4 py-3 border-t border-gray-800">
      {/* Items Display */}
      <div className="text-xs text-gray-400">
        Showing <span className="font-medium text-gray-300">{startItem}</span>{" "}
        to <span className="font-medium text-gray-300">{endItem}</span> of{" "}
        <span className="font-medium text-gray-300">{totalItems}</span> results
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center gap-1">
        {/* Previous Button */}
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className="px-3 py-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-900 hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 text-xs"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="w-3 h-3" />
          Previous
        </button>

        {/* Page Numbers */}
        <div className="flex gap-1">
          {pageNumbers.map((page) => (
            <button
              key={page}
              onClick={() => handlePageClick(page)}
              className={`px-3 py-2 rounded-lg transition-colors text-xs font-medium ${
                page === currentPage
                  ? "bg-purple-600 text-white"
                  : "border border-gray-700 text-gray-400 hover:bg-gray-900 hover:text-gray-300"
              }`}
            >
              {page}
            </button>
          ))}
          {totalPages > 5 && (
            <span className="px-2 py-2 text-gray-500 text-xs">...</span>
          )}
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="px-3 py-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-900 hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 text-xs"
        >
          Next
          <FontAwesomeIcon icon={faChevronRight} className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
