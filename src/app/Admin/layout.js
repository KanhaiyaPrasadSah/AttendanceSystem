import React from 'react';

export default function AdminLayout({ children }) {
  return (
    <div className="admin-layout-wrapper min-h-screen bg-gray-50 text-gray-900 antialiased">
      {/* This is a shared container layout for the Admin section.
        Any sidebar or secondary navigation menu can go here in the future.
      */}
      <div className="w-full">
        {children}
      </div>
    </div>
  );
}