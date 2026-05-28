import { useState } from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden bg-indigo-900 px-4 py-3 flex items-center gap-3 sticky top-0 z-10 shadow">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-indigo-200 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-extrabold text-white text-base tracking-tight">EPMS</span>
        </header>

        <main className="flex-1 p-5 sm:p-7 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
