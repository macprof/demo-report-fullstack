import {
  faChartLine,
  faCog,
  faFileLines,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export function Sidebar() {
  const navItems = [
    { label: "Reports", icon: faFileLines },
    { label: "Dashboard", icon: faChartLine },
    { label: "Settings", icon: faCog },
  ];

  return (
    <div className="w-60 bg-gray-950 text-white h-screen flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            R
          </div>
          <span className="font-semibold text-base">Report</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.label}>
              <button className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-900 transition-colors flex items-center gap-2.5 text-gray-400 hover:text-white">
                <FontAwesomeIcon icon={item.icon} className="w-4 h-4" />
                <span className="text-sm">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-900 cursor-pointer transition-colors">
          <div className="w-9 h-9 bg-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            U
          </div>
          <div className="text-xs min-w-0">
            <div className="font-medium text-white">User</div>
            <div className="text-gray-500 truncate">user@example.com</div>
          </div>
        </div>
      </div>
    </div>
  );
}
