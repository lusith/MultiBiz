'use client';

import { FiSearch, FiBell, FiUser } from 'react-icons/fi';

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 flex-1 max-w-md">
          <FiSearch className="text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search..."
            className="flex-1 outline-none text-sm"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4 ml-auto">
          {/* Notifications */}
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
            <FiBell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Profile */}
          <button className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white">
              <FiUser size={16} />
            </div>
            <span className="hidden md:block text-sm font-medium">You</span>
          </button>
        </div>
      </div>
    </header>
  );
}
