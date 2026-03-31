import { faBell, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export function Header() {
  return (
    <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-8 fixed top-0 left-60 right-0 z-10">
      {/* Left Section - Title */}
      <div>
        <h1 className="text-xl font-semibold text-white">Reports</h1>
      </div>

      {/* Right Section - Action Buttons */}
      <div className="flex items-center gap-4">
        {/* Search Button */}
        <button className="p-2 rounded-lg hover:bg-gray-800 transition-colors text-gray-400 hover:text-white">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="w-4 h-4" />
        </button>

        {/* Notifications Button */}
        <button className="p-2 rounded-lg hover:bg-gray-800 transition-colors text-gray-400 hover:text-white relative">
          <FontAwesomeIcon icon={faBell} className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User Avatar */}
        <button className="w-9 h-9 rounded-lg bg-purple-600 text-white font-semibold text-xs hover:bg-purple-700 transition-colors flex items-center justify-center">
          U
        </button>
      </div>
    </div>
  );
}
