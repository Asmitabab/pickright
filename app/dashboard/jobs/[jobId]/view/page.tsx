"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Job } from "@/app/types";
import Button from "@/app/components/ui/button";
import Card from "@/app/components/ui/card";
import ProgressBar from "@/app/components/ui/progressbar"; // Assuming you have this

// Interface for the full dashboard data we expect from the API
interface JobDashboardData {
  job: Job & { jobTitle: string };
  evaluation: {
    status: string;
    currentInsight: string;
    history: { timestamp: string; message: string }[];
    progress: { current: number, total: number };
  };
  // Add other parts as needed, e.g., applications, stats
}

export default function ViewEvaluationPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.jobId as string;

  const [data, setData] = useState<JobDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) return;

    const fetchDashboardData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // This API route already gives us everything we need!
        const res = await fetch(`/api/dashboard/${jobId}`);
        if (!res.ok) {
          throw new Error("Failed to fetch job data.");
        }
        const result = await res.json();
        setData(result.data);
      } catch (err: any) {
        setError(err.message);
      }
      setIsLoading(false);
    };

    fetchDashboardData();
  }, [jobId]);

  const getProgressPercent = () => {
    if (!data?.evaluation.progress || data.evaluation.progress.total === 0) {
      return 0;
    }
    return (data.evaluation.progress.current / data.evaluation.progress.total) * 100;
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading evaluation status...</div>
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-red-500">Error: {error}</div>
  }

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center">No data found for this job.</div>
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8">
       <Button
        onClick={() => router.push("/dashboard/jobs")}
        variant="secondary"
        fullWidth={false}
        className="flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        Back to Job List
      </Button>

      <Card>
        <h2 className="text-3xl font-bold text-gray-800">
          {data.job.jobTitle}
        </h2>
        <p className="text-gray-500 mb-6">Job ID: {jobId}</p>

        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Current Status</label>
          <div className="text-2xl font-semibold text-blue-600">{data.evaluation.status}</div>
        </div>
        
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Current Insight</label>
          <p className="text-gray-800 bg-gray-100 p-4 rounded-lg">{data.evaluation.currentInsight}</p>
        </div>

        {data.evaluation.progress && data.evaluation.progress.total > 0 && (
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Progress ({data.evaluation.progress.current} / {data.evaluation.progress.total})
            </label>
            <ProgressBar value={getProgressPercent()} color="bg-blue-600" />
          </div>
        )}
      </Card>

      <Card>
         <h3 className="text-xl font-bold text-gray-800 mb-4">
           Evaluation History
         </h3>
         <div className="border-l-2 border-gray-200 pl-4 space-y-6">
            {data.evaluation.history.slice().reverse().map((entry, index) => (
              <div key={index} className="relative">
                <span className="absolute -left-5 top-1 flex h-2 w-2 rounded-full bg-blue-600"></span>
                <p className="text-sm text-gray-500">
                  {new Date(entry.timestamp).toLocaleString()}
                </p>
                <p className="font-medium text-gray-700">{entry.message}</p>
              </div>
            ))}
         </div>
      </Card>

    </div>
  );
}