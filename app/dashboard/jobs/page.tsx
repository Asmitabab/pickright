"use client";

import React, { useState, useMemo, useEffect, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Job } from "@/app/types"; // Import your Job type
import Button from "@/app/components/ui/button";
import Input from "@/app/components/ui/input";
import Card from "@/app/components/ui/card";

// Interface now includes the 'jd' field
interface JobFromDB extends Omit<Job, 'id'> {
  _id: string; 
  jobId: string; 
  jobTitle: string; 
  date: string; 
  jd?: string; // 'jd' is optional
  status: 'Not Started' | 'Resumes Uploaded' | 'Parsing Resumes' | 'Scheduling Quizzes' | 'AI Interviews Pending' | 'Completed' | string;
}

export default function ExistingJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobFromDB[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  // --- State for "Upload Resumes" Modal ---
  const [jobForUpload, setJobForUpload] = useState<JobFromDB | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // --- State for "Trigger Evaluation" Modal ---
  const [jobForTrigger, setJobForTrigger] = useState<JobFromDB | null>(null);
  const [isTriggering, setIsTriggering] = useState(false);
  const [triggerError, setTriggerError] = useState<string | null>(null);

  // --- State for "Upload JD" Modal ---
  const [jobForJDUpload, setJobForJDUpload] = useState<JobFromDB | null>(null);
  const [selectedJDFile, setSelectedJDFile] = useState<File | null>(null);
  const [isUploadingJD, setIsUploadingJD] = useState(false);
  const [jdUploadError, setJDUploadError] = useState<string | null>(null);


  // --- DATA FETCHING (Unchanged) ---
  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/jobs');
        if (res.ok) {
          const data = await res.json();
          setJobs(data.data || []); 
        } else {
          console.error("Failed to fetch jobs");
          setJobs([]);
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setJobs([]);
      }
      setIsLoading(false);
    };

    fetchJobs();
  }, []);

  // --- displayedJobs (Unchanged) ---
  const displayedJobs = useMemo(() => {
    if (!jobs) return [];
    const filtered = jobs.filter(
      (job) =>
        job.jobTitle.toLowerCase().includes(filter.toLowerCase()) ||
        job.jobId.toLowerCase().includes(filter.toLowerCase()) 
    );
    return filtered.sort((a, b) => {
      const dateA = new Date(a.date); 
      const dateB = new Date(b.date);
      if (sortBy === "latest") {
        return dateB.getTime() - dateA.getTime();
      } else {
        return dateA.getTime() - dateB.getTime(); 
      }
    });
  }, [jobs, filter, sortBy]);

  // --- Handlers for opening modals ---
  const handleOpenUploadModal = (job: JobFromDB) => {
    setJobForUpload(job);
    setSelectedFile(null);
    setUploadError(null);
  };
  const handleOpenTriggerModal = (job: JobFromDB) => {
    setJobForTrigger(job);
    setTriggerError(null);
  };
  const handleOpenJDUploadModal = (job: JobFromDB) => {
    setJobForJDUpload(job);
    setSelectedJDFile(null);
    setJDUploadError(null);
  };

  // --- Handler for closing all modals ---
  const handleCloseModals = () => {
    setJobForUpload(null);
    setJobForTrigger(null);
    setJobForJDUpload(null);
    setIsUploading(false);
    setIsTriggering(false);
    setIsUploadingJD(false);
  };

  // --- Handler for submitting "Upload Resumes" (Unchanged) ---
  const handleSubmitUpload = async () => {
    if (!jobForUpload || !selectedFile) {
      setUploadError("Please select a file to upload.");
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    try {
      const presignRes = await fetch(`/api/jobs/${jobForUpload.jobId}/get-upload-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: selectedFile.name, fileType: selectedFile.type })
      });
      if (!presignRes.ok) {
        const err = await presignRes.json();
        throw new Error(err.error || 'Could not get upload URL.');
      }
      const { data } = await presignRes.json();
      const { uploadUrl, s3Path } = data;
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        body: selectedFile,
        headers: { 'Content-Type': selectedFile.type }
      });
      if (!uploadRes.ok) throw new Error('S3 upload failed.');
      const confirmRes = await fetch(`/api/jobs/${jobForUpload.jobId}/confirm-upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ s3Path: s3Path })
      });
      if (!confirmRes.ok) throw new Error('Failed to confirm upload.');
      setJobs(prevJobs => 
        prevJobs.map(job => 
          job.jobId === jobForUpload.jobId
            ? { ...job, status: 'Resumes Uploaded' } 
            : job
        )
      );
      handleCloseModals();
    } catch (error: any) {
      setUploadError(error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // --- Handler for submitting "Trigger Evaluation" (Unchanged) ---
  const handleSubmitTrigger = async () => {
    if (!jobForTrigger) return;
    setIsTriggering(true);
    setTriggerError(null);
    try {
      const res = await fetch('/api/evaluation/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: jobForTrigger.jobId
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to start evaluation");
      }
      setJobs(prevJobs => 
        prevJobs.map(job => 
          job.jobId === jobForTrigger.jobId
            ? { ...job, status: 'Parsing Resumes' } 
            : job
        )
      );
      handleCloseModals();
    } catch (error: any) {
      setTriggerError(error.message);
    } finally {
      setIsTriggering(false);
    }
  };

  // --- Handler for submitting "Upload JD" (Unchanged) ---
  const handleSubmitJDUpload = async () => {
    if (!jobForJDUpload || !selectedJDFile) {
      setJDUploadError("Please select a file to upload.");
      return;
    }
    setIsUploadingJD(true);
    setJDUploadError(null);
    try {
      const presignRes = await fetch(`/api/jobs/get-jd-upload-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedJDFile.name,
          fileType: selectedJDFile.type,
          jobId: jobForJDUpload.jobId
        })
      });
      if (!presignRes.ok) {
        const err = await presignRes.json();
        throw new Error(err.error || 'Could not get upload URL.');
      }
      const { data } = await presignRes.json();
      const { uploadUrl, s3Path } = data;
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        body: selectedJDFile,
        headers: { 'Content-Type': selectedJDFile.type }
      });
      if (!uploadRes.ok) throw new Error('S3 upload failed.');
      const confirmRes = await fetch(`/api/jobs/${jobForJDUpload.jobId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jd: s3Path })
      });
      if (!confirmRes.ok) throw new Error('Failed to update job with new JD.');
      setJobs(prevJobs => 
        prevJobs.map(job => 
          job.jobId === jobForJDUpload.jobId
            ? { ...job, jd: s3Path } 
            : job
        )
      );
      handleCloseModals();
    } catch (error: any) {
      setJDUploadError(error.message);
    } finally {
      setIsUploadingJD(false);
    }
  };


  // --- MODIFIED: Helper function to render action buttons ---
  const renderActions = (job: JobFromDB) => {
    const editButton = (
      <Button 
        onClick={() => router.push(`/dashboard/jobs/${job.jobId}/edit`)}
        variant="secondary" 
        fullWidth={false} 
        className="py-1 px-3 text-sm"
      >
        Edit
      </Button>
    );

    const uploadJDButton = (
      <Button 
        onClick={() => handleOpenJDUploadModal(job)}
        variant="secondary" 
        fullWidth={false} 
        // --- MODIFIED: Highlight border red if JD is missing ---
        className={`py-1 px-3 text-sm ${!job.jd ? 'border-2 border-red-500' : ''}`}
        title={!job.jd ? "Job Description is missing!" : "Replace Job Description"}
      >
        {/* --- MODIFIED: Text changed from "Re-upload JD" to "Replace JD" --- */}
        {job.jd ? "Replace JD" : "Upload JD"}
      </Button>
    );

    // Conditional buttons
    switch (job.status) {
      case 'Not Started':
        return (
          <>
            {editButton}
            {uploadJDButton}
            <Button 
              onClick={() => handleOpenUploadModal(job)}
              variant="primary" 
              fullWidth={false} 
              className="py-1 px-3 text-sm"
            >
              {/* --- Initial text --- */}
              Upload Resumes
            </Button>
            <Button 
              variant="secondary" 
              fullWidth={false} 
              className="py-1 px-3 text-sm"
              disabled={true} 
              title="Upload resumes and a JD to enable"
            >
              Trigger Evaluation
            </Button>
          </>
        );
      
      case 'Resumes Uploaded':
         return (
          <>
            {editButton}
            {uploadJDButton}
            <Button 
              onClick={() => handleOpenUploadModal(job)}
              variant="secondary" 
              fullWidth={false} 
              className="py-1 px-3 text-sm"
            >
              {/* --- MODIFIED: Text changed from "Re-upload Resumes" to "Replace Resumes" --- */}
              Replace Resumes
            </Button>
            <Button 
              onClick={() => handleOpenTriggerModal(job)}
              variant="success"
              fullWidth={false} 
              className="py-1 px-3 text-sm"
              disabled={!job.jd} // Logic is unchanged
              title={!job.jd ? "Upload a Job Description to enable" : "Start AI Evaluation"} 
            >
              Trigger Evaluation
            </Button>
          </>
        );

      case 'Completed':
        return (
          <>
            {editButton}
            {uploadJDButton}
            <Button 
              onClick={() => router.push(`/dashboard/jobs/${job.jobId}/view`)}
              variant="secondary" 
              fullWidth={false} 
              className="py-1 px-3 text-sm"
            >
              View Status
            </Button>
            <Button 
              onClick={() => router.push(`/dashboard/jobs/${job.jobId}`)}
              variant="success" 
              fullWidth={false} 
              className="py-1 px-3 text-sm"
            >
              View Shortlist
            </Button>
          </>
        );
      default:
        // 'Parsing Resumes', 'AI Interviews Pending', etc.
        return (
          <>
            {editButton}
            {uploadJDButton}
            <Button 
              onClick={() => router.push(`/dashboard/jobs/${job.jobId}/view`)}
              variant="secondary" 
              fullWidth={false} 
              className="py-1 px-3 text-sm"
            >
              View Status
            </Button>
          </>
        );
    }
  };


  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading jobs...</div>
  }

  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-4 py-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Existing Job Openings
            </h1>
            <p className="text-gray-500 mt-1">
              Filter, sort, and manage your job pipelines.
            </p>
          </div>
          <Button
            onClick={() => router.push("/dashboard")}
            variant="secondary"
            fullWidth={false}
          >
            Back to Dashboard
          </Button>
        </header>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <input
            type="text"
            placeholder="Filter by Job ID or Title..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full sm:w-auto px-4 py-2 border rounded-lg text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-slate-500"
          >
            <option value="latest">Sort by Latest</option>
            <option value="oldest">Sort by Oldest</option>
          </select>
        </div>
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Job Title
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Date Posted
                </th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {displayedJobs.map((job) => (
                <tr
                  key={job._id}
                  className="hover:bg-slate-50 transition"
                >
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-900 whitespace-no-wrap font-semibold">
                      {job.jobTitle}
                    </p>
                    <p className="text-gray-600 whitespace-no-wrap text-xs">
                      ID: {job.jobId} 
                    </p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    {/* Dynamic status styling */}
                    <span className={`relative inline-block px-3 py-1 font-semibold leading-tight ${
                      job.status === 'Not Started' ? 'text-gray-700' : 
                      job.status === 'Resumes Uploaded' ? 'text-yellow-700' :
                      job.status === 'Completed' ? 'text-green-700' : 'text-blue-700'
                    }`}>
                      <span
                        aria-hidden
                        className={`absolute inset-0 ${
                          job.status === 'Not Started' ? 'bg-gray-200' : 
                          job.status === 'Resumes Uploaded' ? 'bg-yellow-200' :
                          job.status === 'Completed' ? 'bg-green-200' : 'bg-blue-200'
                        } opacity-50 rounded-full`}
                      ></span>
                      <span className="relative">{job.status}</span>
                    </span>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <p className="text-gray-600 whitespace-no-wrap">
                      {new Date(job.date).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <div className="flex gap-2 flex-wrap">
                      {renderActions(job)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {displayedJobs.length === 0 && !isLoading && (
          <div className="text-center py-12 bg-gray-50 rounded-lg mt-6">
            <h3 className="text-xl font-semibold text-gray-700">
              No Jobs Found
            </h3>
            <p className="text-gray-500 mt-2">
              Click "Add New Job Opening" on the dashboard to create one.
            </p>
          </div>
        )}
      </div>

      {/* --- Upload Resumes Modal (Unchanged) --- */}
      {jobForUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <Card className="max-w-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {/* --- MODIFIED: Dynamic Title --- */}
              {jobForUpload.status === 'Not Started' ? 'Upload Resumes' : 'Replace Resumes'}
            </h2>
            <p className="text-gray-600 mb-6">
              Upload a file containing all resumes for: <strong className="text-gray-900">{jobForUpload.jobTitle}</strong>
            </p>
            <div className="mb-4">
              <label htmlFor="resumeFile" className="block text-gray-700 text-sm font-bold mb-2">
                Resume File (ZIP file)
              </label>
              <input
                id="resumeFile"
                type="file"
                accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.zip,.rar,.7z"
                onChange={(e: ChangeEvent<HTMLInputElement>) => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
            {selectedFile && (
              <p className="text-green-600 text-sm -mt-2 mb-4">Selected: {selectedFile.name}</p>
            )}
            {uploadError && (
              <p className="text-red-500 text-sm text-center my-4">{uploadError}</p>
            )}
            <div className="flex items-center justify-end gap-4 mt-8">
              <Button onClick={handleCloseModals} variant="secondary" fullWidth={false}>
                Cancel
              </Button>
              <Button 
                onClick={handleSubmitUpload} 
                variant="primary" 
                fullWidth={false}
                disabled={isUploading || !selectedFile}
              >
                {isUploading ? "Uploading..." : "Upload File"}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* --- Trigger Evaluation Modal (Unchanged) --- */}
      {jobForTrigger && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <Card className="max-w-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Confirm Evaluation
            </h2>
            <p className="text-gray-600 mb-6">
              You are about to start the AI evaluation for: <strong className="text-gray-900">{jobForTrigger.jobTitle}</strong>. This cannot be undone.
            </p>
            {triggerError && (
              <p className="text-red-500 text-sm text-center my-4">{triggerError}</p>
            )}
            <div className="flex items-center justify-end gap-4 mt-8">
              <Button onClick={handleCloseModals} variant="secondary" fullWidth={false}>
                Cancel
              </Button>
              <Button 
                onClick={handleSubmitTrigger} 
                variant="success" 
                fullWidth={false}
                disabled={isTriggering}
              >
                {isTriggering ? "Starting..." : "Start Evaluation"}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* --- Upload Job Description Modal (Unchanged) --- */}
      {jobForJDUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <Card className="max-w-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {/* --- MODIFIED: Dynamic Title --- */}
              {jobForJDUpload.jd ? 'Replace Job Description' : 'Upload Job Description'}
            </h2>
            <p className="text-gray-600 mb-6">
              Upload a `.pdf` or `.docx` file for: <strong className="text-gray-900">{jobForJDUpload.jobTitle}</strong>
            </p>
            <div className="mb-4">
              <label htmlFor="jdFile" className="block text-gray-700 text-sm font-bold mb-2">
                Job Description File (PDF/Doc)
              </label>
              <input
                id="jdFile"
                type="file"
                accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e: ChangeEvent<HTMLInputElement>) => setSelectedJDFile(e.target.files ? e.target.files[0] : null)}
                className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
            {selectedJDFile && (
              <p className="text-green-600 text-sm -mt-2 mb-4">Selected: {selectedJDFile.name}</p>
            )}
            {jdUploadError && (
              <p className="text-red-500 text-sm text-center my-4">{jdUploadError}</p>
            )}
            <div className="flex items-center justify-end gap-4 mt-8">
              <Button onClick={handleCloseModals} variant="secondary" fullWidth={false}>
                Cancel
              </Button>
              <Button 
                onClick={handleSubmitJDUpload} 
                variant="primary" 
                fullWidth={false}
                disabled={isUploadingJD || !selectedJDFile}
              >
                {isUploadingJD ? "Uploading..." : "Upload JD"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}