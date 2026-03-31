import React from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex bg-black">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="ml-60 w-full">
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="mt-16 px-10 py-8 min-h-screen bg-black">
          {children}
        </main>
      </div>
    </div>
  );
}
