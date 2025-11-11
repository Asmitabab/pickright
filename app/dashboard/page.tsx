"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation"; // <-- THE FIX IS HERE
import Button from "@/app/components/ui/button";
import Link from "next/link";

export default function DashboardPage() {
  const { user, logout, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // This is your route protection
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">HR Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Welcome back, {user.name}! Let's find the best talent!
          </p>
        </div>
        <Button onClick={logout} variant="secondary" fullWidth={false} className="mt-4 md:mt-0">
          Logout
        </Button>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <Link 
          href="/dashboard/jobs/new"
          className="bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl cursor-pointer transform hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center border border-gray-200 hover:border-slate-500"
        >
          <div className="bg-slate-100 text-slate-600 rounded-full p-4 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Add New Job Opening
          </h3>
          <p className="text-gray-500">
            Create and post a new job listing for candidates.
          </p>
        </Link>
        <Link 
          href="/dashboard/jobs"
          className="bg-white p-8 rounded-xl shadow-lg hover:shadow-2xl cursor-pointer transform hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center border border-gray-200 hover:border-amber-500"
        >
          <div className="bg-amber-100 text-amber-600 rounded-full p-4 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Check Existing Openings
          </h3>
          <p className="text-gray-500">
            View and manage all current job listings and their applicants.
          </p>
        </Link>
      </div>
    </div>
  );
}