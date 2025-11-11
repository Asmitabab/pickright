"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Job, JobAnalysisData } from "@/app/types";
import Button from "@/app/components/ui/button";
import ProgressBar from "@/app/components/ui/progressbar";

// --- MOCK DATA (from your original file) ---
// Replace this with a fetch call when your API is ready.
const mockAnalysisData: { [key: string]: JobAnalysisData } = {
  "JOB-001": {
    totalApplicants: 52,
    shortlistedApplicants: 4,
    experience: { "0-2 years": 10, "3-5 years": 22, "5+ years": 20 },
    shortlistedExperience: { "3-5 years": 2, "5+ years": 2 },
    allAvgScores: { coding: 75, quantitative: 70, logical: 80 },
    shortlistedAvgScores: { coding: 86.25, quantitative: 83.25, logical: 90 },
    shortlistedHighestScores: { coding: 92, quantitative: 90, logical: 95 },
    shortlistedSkillScores: { React: 87.5, JavaScript: 86.25, HTML: 85, CSS: 80, Node: 75, MongoDB: 70, SQL: 85, TailwindCSS: 90 },
  },
  "JOB-002": { totalApplicants: 78, shortlistedApplicants: 1, experience: { "0-2 years": 5, "3-5 years": 30, "5+ years": 43 }, shortlistedExperience: { "5+ years": 1 }, allAvgScores: { coding: 80, quantitative: 75, logical: 82 }, shortlistedAvgScores: { coding: 95, quantitative: 90, logical: 85 }, shortlistedHighestScores: { coding: 95, quantitative: 90, logical: 85 }, shortlistedSkillScores: { Node: 95, Express: 90, MongoDB: 88, API: 92 } },
  "JOB-003": { totalApplicants: 34, shortlistedApplicants: 3, experience: { "0-2 years": 14, "3-5 years": 15, "5+ years": 5 }, shortlistedExperience: { "3-5 years": 2, "5+ years": 1 }, allAvgScores: { coding: 60, quantitative: 70, logical: 85 }, shortlistedAvgScores: { coding: 69, quantitative: 81.6, logical: 92.6 }, shortlistedHighestScores: { coding: 72, quantitative: 85, logical: 95 }, shortlistedSkillScores: { Figma: 92.5, Sketch: 92.5, Photoshop: 85, AdobeXD: 92, Illustrator: 80, InVision: 88, UI: 92 } },
  "JOB-004": { totalApplicants: 45, shortlistedApplicants: 1, experience: { "0-2 years": 8, "3-5 years": 17, "5+ years": 20 }, shortlistedExperience: { "5+ years": 1 }, allAvgScores: { coding: 80, quantitative: 78, logical: 85 }, shortlistedAvgScores: { coding: 98, quantitative: 95, logical: 96 }, shortlistedHighestScores: { coding: 98, quantitative: 95, logical: 96 }, shortlistedSkillScores: { React: 98, JavaScript: 95, Redux: 90 } },
  "JOB-005": { totalApplicants: 61, shortlistedApplicants: 0, experience: { "0-2 years": 3, "3-5 years": 25, "5+ years": 33 }, shortlistedExperience: {}, allAvgScores: { coding: 70, quantitative: 75, logical: 78 }, shortlistedAvgScores: {}, shortlistedHighestScores: {}, shortlistedSkillScores: {} },
};

const StatCard: React.FC<{ label: string; value: number; icon: string }> = ({
  label,
  value,
  icon,
}) => (
  <div className="bg-white p-6 rounded-2xl shadow-lg border flex-1">
    <div className="flex items-center gap-4">
      <div className="text-3xl">{icon}</div>
      <div>
        <p className="text-4xl font-bold text-slate-800">{value}</p>
        <p className="text-gray-500 font-medium">{label}</p>
      </div>
    </div>
  </div>
);

export default function JobAnalysisPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.jobId as string;

  const [job, setJob] = useState<Job | null>(null);
  const [analysis, setAnalysis] = useState<JobAnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!jobId) return;
    
    const fetchAnalysisData = async () => {
      setIsLoading(true);
      try {
        // 1. Fetch job details (for title)
        // Inside fetchAnalysisData
const jobRes = await fetch(`/api/jobs/${jobId}`);
if (jobRes.ok) {
  // Change this:
  // const { job: fetchedJob } = await jobRes.json();
  // To this:
  const { data: fetchedJob } = await jobRes.json();
  setJob(fetchedJob);
}
        // 2. Fetch analysis data
        // TODO: Replace this with your API call
        // const analysisRes = await fetch(`/api/analysis/${jobId}`);
        
        // Using mock data for now
        setAnalysis(mockAnalysisData[jobId] || null);

      } catch (error) {
        console.error("Error fetching data:", error);
      }
      setIsLoading(false);
    };

    fetchAnalysisData();
  }, [jobId]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading analysis...</div>
  }

  if (!job || !analysis || Object.keys(analysis.shortlistedAvgScores).length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-8">
        <Button
          onClick={() => router.push(`/dashboard/jobs/${jobId}`)}
          variant="secondary"
          fullWidth={false}
          className="flex items-center gap-2 mb-6"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Back to Applicant List
        </Button>
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <h2 className="text-3xl font-bold text-gray-800">
            No Analysis Data Available
          </h2>
          <p className="text-gray-500 mt-2">
            Analysis for this job is not yet available.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 space-y-8">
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
      <div>
        <h2 className="text-3xl font-bold text-gray-800">
          Overall Analysis for {job.title}
        </h2>
        <p className="text-gray-500">Job ID: {jobId}</p>
      </div>
      <div className="flex flex-col md:flex-row gap-8">
        <StatCard
          label="Total Applicants"
          value={analysis.totalApplicants}
          icon="👥"
        />
        <StatCard
          label="Shortlisted Candidates"
          value={analysis.shortlistedApplicants}
          icon="✅"
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Test Scores Analysis 🎯
          </h3>
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-gray-700 mb-2">
                All Candidates (Average)
              </p>
              <div className="flex justify-around bg-slate-50 p-3 rounded-lg">
                {Object.entries(analysis.allAvgScores).map(
                  ([section, score]) => (
                    <div key={section} className="text-center">
                      <p className="font-bold text-slate-800 text-lg">
                        {score}%
                      </p>
                      <p className="text-sm capitalize text-gray-500">
                        {section}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>
            <div>
              <p className="font-semibold text-gray-700 mb-2">
                Shortlisted Candidates
              </p>
              <ul className="space-y-2 text-gray-600">
                {Object.entries(analysis.shortlistedAvgScores).map(
                  ([section, score]) => (
                    <li
                      key={section}
                      className="flex justify-between p-2 rounded-md hover:bg-slate-50"
                    >
                      <span className="capitalize font-medium">{section}</span>
                      <div className="font-semibold">
                        Avg:{" "}
                        <span className="text-green-600">
                          {(score as number).toFixed(1)}%
                        </span>{" "}
                        | High:{" "}
                        <span className="text-blue-600">
                          {
                            analysis.shortlistedHighestScores[
                              section as keyof typeof analysis.shortlistedHighestScores
                            ]
                          }
                          %
                        </span>
                      </div>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-lg border">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Top Skills of Shortlisted Candidates 💡
          </h3>
          <ul className="space-y-4">
            {Object.entries(analysis.shortlistedSkillScores)
              .sort(([, a], [, b]) => (b as number) - (a as number))
              .slice(0, 5)
              .map(([skill, score]) => (
                <li key={skill}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-gray-700">{skill}</span>
                    <span className="font-bold text-sm text-slate-600">
                      {(score as number).toFixed(1)}% Avg
                    </span>
                  </div>
                  <ProgressBar value={score as number} color="bg-amber-500" />
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
