"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Applicant } from "@/app/types";
import Button from "@/app/components/ui/button";
import ProgressBar from "@/app/components/ui/progressbar";

// --- MOCK DATA (from your original file) ---
// We need this data again to find the specific applicant
const mockApplicants: { [key: string]: Applicant[] } = {
  "JOB-001": [
    { name: "Alice Johnson", email: "alice@example.com", phone: "123-456-7890", isRecommended: false, isRejected: false, skills: { React: 95, JavaScript: 90, HTML: 85, CSS: 80 }, testScores: { coding: 92, quantitative: 88, logical: 95 } },
    { name: "Bob Williams", email: "bob@example.com", phone: "234-567-8901", isRecommended: false, isRejected: false, skills: { React: 80, JavaScript: 85, Node: 75, MongoDB: 70 }, testScores: { coding: 78, quantitative: 80, logical: 85 } },
    { name: "Chloe Davis", email: "chloe@example.com", phone: "345-678-9012", isRecommended: false, isRejected: false, skills: { React: 90, JavaScript: 88, SQL: 85 }, testScores: { coding: 90, quantitative: 90, logical: 88 } },
    { name: "Daniel White", email: "daniel@example.com", phone: "456-789-0123", isRecommended: false, isRejected: false, skills: { React: 85, JavaScript: 82, TailwindCSS: 90 }, testScores: { coding: 85, quantitative: 75, logical: 92 } },
  ],
  "JOB-002": [
    { name: "Charlie Brown", email: "charlie@example.com", phone: "345-678-9012", isRecommended: false, isRejected: false, skills: { Node: 95, Express: 90, MongoDB: 88, API: 92 }, testScores: { coding: 95, quantitative: 90, logical: 85 } },
  ],
  "JOB-003": [
    { name: "Diana Prince", email: "diana@example.com", phone: "456-789-0123", isRecommended: false, isRejected: false, skills: { Figma: 95, Sketch: 90, Photoshop: 85 }, testScores: { coding: 70, quantitative: 85, logical: 95 } },
    { name: "Eve Adams", email: "eve@example.com", phone: "567-890-1234", isRecommended: false, isRejected: false, skills: { Figma: 90, AdobeXD: 92, Illustrator: 80 }, testScores: { coding: 65, quantitative: 78, logical: 90 } },
    { name: "Frank Miller", email: "frank@example.com", phone: "678-901-2345", isRecommended: false, isRejected: false, skills: { Sketch: 95, InVision: 88, UI: 92 }, testScores: { coding: 72, quantitative: 82, logical: 93 } },
  ],
  "JOB-004": [
     { name: "Grace Hopper", email: "grace@example.com", phone: "789-012-3456", isRecommended: false, isRejected: false, skills: { React: 98, JavaScript: 95, Redux: 90 }, testScores: { coding: 98, quantitative: 95, logical: 96 } },
  ],
  "JOB-005": [],
};

export default function CandidateDetailPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.jobId as string;
  const applicantEmail = decodeURIComponent(params.applicantEmail as string);

  const [candidate, setCandidate] = useState<Applicant | null>(null);

  // We find the candidate from our mock data
  useEffect(() => {
    if (jobId && applicantEmail) {
      const applicantsForJob = mockApplicants[jobId] || [];
      const foundCandidate = applicantsForJob.find(
        (app) => app.email === applicantEmail
      );
      setCandidate(foundCandidate || null);
    }
  }, [jobId, applicantEmail]);

  const getScoreColor = (score: number) => {
    if (score >= 85) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };
  
  // TODO: Implement Recommend/Reject logic
  // This would now be a fetch call to your backend
  const handleRecommend = () => {
    // e.g., fetch(`/api/jobs/${jobId}/applicant/${applicantEmail}/recommend`, { method: 'POST' })
    alert(`Recommending ${candidate?.name}. (Implement backend call)`);
    // Optimistically update UI or re-fetch
    if (candidate) {
        setCandidate({ ...candidate, isRecommended: true, isRejected: false });
    }
  };
  
  const handleReject = () => {
    // e.g., fetch(`/api/jobs/${jobId}/applicant/${applicantEmail}/reject`, { method: 'POST' })
    alert(`Rejecting ${candidate?.name}. (Implement backend call)`);
    // On success, navigate back to list
    router.push(`/dashboard/jobs/${jobId}`);
  };


  if (!candidate) {
    return <div className="min-h-screen flex items-center justify-center">Loading candidate...</div>;
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-8">
      <Button
        onClick={() => router.push(`/dashboard/jobs/${jobId}`)}
        variant="secondary"
        fullWidth={false}
        className="flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
        Back to Applicant List
      </Button>

      <div className="bg-white p-6 rounded-2xl shadow-lg border flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            {candidate.name}{" "}
            {candidate.isRecommended && <span title="Recommended">⭐</span>}
          </h2>
          <p className="text-gray-500 mt-1">
            Email: {candidate.email} | Phone: {candidate.phone}
          </p>
        </div>
        <div className="flex gap-4">
          <Button
            onClick={handleRecommend}
            variant="success"
            fullWidth={false}
            className="px-6"
            disabled={candidate.isRecommended}
          >
            {candidate.isRecommended ? "Recommended" : "Recommend"}
          </Button>
          <Button
            onClick={handleReject}
            variant="danger"
            fullWidth={false}
            className="px-6"
          >
            Reject
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Test Performance 📊
          </h3>
          <ul className="space-y-5">
            {Object.entries(candidate.testScores).map(([section, score]) => (
              <li key={section}>
                <div className="flex justify-between items-center mb-1">
                  <span className="capitalize font-semibold text-gray-700">
                    {section}
                  </span>
                  <span
                    className={`font-bold text-sm ${getScoreColor(
                      score
                    ).replace("bg-", "text-")}`}
                  >
                    {score}%
                  </span>
                </div>
                <ProgressBar value={score} color={getScoreColor(score)} />
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Skills Dashboard 🚀
          </h3>
          <ul className="space-y-5">
            {Object.entries(candidate.skills).map(([skill, proficiency]) => (
              <li key={skill}>
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-700">{skill}</span>
                  <span className="font-bold text-sm text-slate-600">
                    {proficiency}%
                  </span>
                </div>
                <ProgressBar value={proficiency} color="bg-slate-500" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
