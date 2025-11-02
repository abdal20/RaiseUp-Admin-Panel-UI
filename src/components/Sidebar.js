import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiFileText,
  FiUsers,
  FiZap,
  FiUploadCloud,
  FiX
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const navItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/quotes', icon: FiFileText, label: 'Quotes' },
    { path: '/users', icon: FiUsers, label: 'Users' },
    { path: '/ai-generator', icon: FiZap, label: 'AI Generator' },
    { path: '/bulk-import', icon: FiUploadCloud, label: 'Bulk Import' },
  ];

  return (
      <>
        {/* Overlay for mobile */}
        {isOpen && (
            <div
                className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
                onClick={toggleSidebar}
            />
        )}

        {/* Sidebar */}
        <aside
            className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out ${
                isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}
        >
          <div className="flex items-center justify-between p-6 lg:hidden">
            <h2 className="text-xl font-bold">Menu</h2>
            <button onClick={toggleSidebar}>
              <FiX size={24} />
            </button>
          </div>

          <nav className="mt-6 lg:mt-0">
            {navItems.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-6 py-4 transition ${
                            isActive
                                ? 'bg-primary-600 text-white'
                                : 'text-gray-300 hover:bg-gray-800'
                        }`
                    }
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
            ))}
          </nav>
        </aside>
      </>
  );
};

export default Sidebar;
