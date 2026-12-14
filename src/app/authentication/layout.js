import React from 'react';

export default function AuthenticationLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col antialiased">
      {/* This is a shared container layout wrapper. 
        Any element written here (like an auth navigation header) 
        will remain persistent when switching between Login and Registration.
      */}
      <main className="flex-grow">
        {children}
      </main>
    </div>
  );
}