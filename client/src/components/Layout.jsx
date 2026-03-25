import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Navbar from './Navbar';
import DesktopSidebar from './MobileMenu';  // Repurposed as sidebar

export default function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <div className="flex">
        <DesktopSidebar />
        <main className="pt-16 pb-24 md:pb-8 lg:ml-64 flex-1 min-h-[calc(100vh-7rem)]">
          <Outlet />
        </main>
      </div>
      <Navbar />
    </div>
  );
}

