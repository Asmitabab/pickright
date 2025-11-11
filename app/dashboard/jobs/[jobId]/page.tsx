"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { Job, Applicant } from "@/app/types";
import Button from "@/app/components/ui/button";
import Link from "next/link";

// --- MOCK DATA (from your original file) ---
// Since your backend API for applicants isn't specified,
// we'll use the original mock data here.
// Replace this with a fetch call when your API is ready.
const mockApplicants: { [key: string]: Applicant[] } = {
  "JOB-001": [
    { name: "Alice Johnson", email: "alice@example.com", phone: "123-456-7890", isRecommended: false, isRejected: false, skills: { React: 95 }, testScores: { coding: 92 } },
    { name: "Bob Williams", email: "bob@example.com", phone: "234-567-8901", isRecommended: false, isRejected: false, skills: { React: 80 }, testScores: { coding: 78 } },
    { name: "Chloe Davis", email: "chloe@example.com", phone: "345-678-9012", isRecommended: false, isRejected: false, skills: { React: 90 }, testScores: { coding: 90 } },
    { name: "Daniel White", email: "daniel@example.com", phone: "456-789-0123", isRecommended: false, isRejected: false, skills: { React: 85 }, testScores: { coding: 85 } },
  ],
  "JOB-002": [
    { name: "Charlie Brown", email: "charlie@example.com", phone: "345-678-9012", isRecommended: false, isRejected: false, skills: { Node: 95 }, testScores: { coding: 95 } },
  ],
  "JOB-003": [
    { name: "Diana Prince", email: "diana@example.com", phone: "456-789-0123", isRecommended: false, isRejected: false, skills: { Figma: 95 }, testScores: { coding: 70 } },
    { name: "Eve Adams", email: "eve@example.com", phone: "567-890-1234", isRecommended: false, isRejected: false, skills: { Figma: 90 }, testScores: { coding: 65 } },
    { name: "Frank Miller", email: "frank@example.com", phone: "678-901-2345", isRecommended: false, isRejected: false, skills: { Sketch: 95 }, testScores: { coding: 72 } },
  ],
  "JOB-004": [
     { name: "Grace Hopper", email: "grace@example.com", phone: "789-012-3456", isRecommended: false, isRejected: false, skills: { React: 98 }, testScores: { coding: 98 } },
  ],
  "JOB-005": [],
};

// This page shows applicants for a specific job
export default function ApplicantListPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.jobId as string;

  const [job, setJob] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // --- DATA FETCHING ---
  useEffect(() => {
    if (!jobId) return;
    
    const fetchJobDetails = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch job details (title, etc.)
        const jobRes = await fetch(`/api/jobs/${jobId}`);
        if (jobRes.ok) {
          const { data: fetchedJob } = await jobRes.json();
          setJob(fetchedJob);
        } else {
          console.error("Failed to fetch job");
        }
        
        // 2. Fetch applicants
        // TODO: Replace this with your API call
        // const applicantsRes = await fetch(`/api/dashboard/${jobId}`);
        // if(applicantsRes.ok) { ... }
        
        // Using mock data for now, matching against the real jobId
        // We use the raw `jobId` string (which might be "JOB-001" or a MongoDB ID)
        // This is a placeholder until your backend is ready
        setApplicants(mockApplicants[jobId] || []);

      } catch (error) {
        console.error("Error fetching job details:", error);
      }
      setIsLoading(false);
    };

    fetchJobDetails();
  }, [jobId]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading applicants...</div>
  }

  if (!job) {
     return <div className="min-h-screen flex items-center justify-center">Job not found.</div>
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      <Button
        onClick={() => router.push("/dashboard/jobs")}
        variant="secondary"
        fullWidth={false}
        className="flex items-center gap-2 mb-6"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        Back to Job List
      </Button>
      
      <h2 className="text-3xl font-bold text-gray-800">
        Applicants for {job.title}
      </h2>
      <p className="text-gray-500 mb-6">Job ID: {jobId}</p>
      
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <Button
          onClick={() => alert("Download logic not implemented")}
          variant="secondary"
          fullWidth={false}
        >
          Download Shortlist
        </Button>
        {/* Link to the new analysis page */}
        <Link href={`/dashboard/jobs/${jobId}/analysis`}>
          <Button variant="secondary" fullWidth={false}>
            See Overall Analysis
          </Button>
        </Link>
      </div>

      {applicants.length > 0 ? (
        <div className="space-y-4">
          {applicants.map((applicant) => (
            <Link
              key={applicant.email}
              // We use email as the unique ID, just like in the original mock data
              href={`/dashboard/jobs/${jobId}/applicant/${encodeURIComponent(applicant.email)}`}
              className="block bg-white p-4 rounded-lg shadow border border-gray-200 cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <h3 className="font-bold text-lg text-slate-800">
                {applicant.name} {applicant.isRecommended && "⭐"}
              </h3>
              <p className="text-gray-600">{applicant.email}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <h3 className="text-xl font-semibold text-gray-700">
            No Shortlisted Applicants
          </h3>
          <p className="text-gray-500 mt-2">
            There are currently no shortlisted applicants for this position.
          </p>
        </div>
      )}
    </div>
  );
}
