"use client";

import React, { useState, FC, FormEvent, ChangeEvent, ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import Card from "@/app/components/ui/card";
import Input from "@/app/components/ui/input";
import Button from "@/app/components/ui/button";
import TextArea from "@/app/components/ui/textarea";
import { useAuth } from "@/app/context/AuthContext";

// --- Interfaces ---
interface JobStepProps {
  onNext: (data: any) => void;
  onCancel: () => void;
}
interface SkippableJobStepProps extends JobStepProps {
  onSkip: () => void;
}
interface FinishableJobStepProps {
  onFinish: (data: any) => void;
  onSkip: () => void;
  onCancel: () => void;
}
interface Section {
  name: string;
  numQuestions: number;
}

// --- Step 1 Component (Job Details) ---
const AddJobPage: FC<JobStepProps> = ({ onNext, onCancel }) => {
  const [jobTitle, setJobTitle] = useState("");
  const [vacancies, setVacancies] = useState(1); // Default to 1

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (jobTitle && vacancies) {
      onNext({
        baseDetails: { jobTitle, vacancies },
      });
    } else {
      alert("Please fill out all fields.");
    }
  };

  return (
    <Card className="max-w-2xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Create New Job (Step 1/5)</h2>
      <p className="text-center text-gray-500 mb-8">Start with the basic details.</p>
      <form onSubmit={handleSubmit}>
        <Input id="jobTitle" type="text" label="Job Title" placeholder="e.g., Senior React Developer" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
        <Input id="vacancies" type="number" label="Number of Vacancies" placeholder="e.g., 5" value={vacancies} onChange={(e) => setVacancies(parseInt(e.target.value) || 1)} />
        {/* JD Upload is removed from here */}
        <div className="flex items-center justify-between gap-4 mt-8">
          <Button type="button" onClick={onCancel} variant="secondary">Cancel</Button>
          <Button type="submit">Next: Customize Process</Button>
        </div>
      </form>
    </Card>
  );
};

// --- Step 2 Component (Info Page) ---
const CustomizationInfoPage: FC<JobStepProps> = ({ onNext, onCancel }) => (
    <Card className="max-w-3xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Customize Your Shortlisting Process</h2>
      <p className="text-center text-gray-500 mb-8">Tailor the hiring steps to find the perfect candidates.</p>
      <div className="text-left text-gray-700 space-y-4">
        <p>You can now configure the following automated steps for this job opening:</p>
        <ul className="list-disc list-inside space-y-3 pl-4">
          <li><b>Resume Screening:</b> Automatically filter candidates based on keywords, required skills, experience, and location.</li>
          <li><b>Online Assessment:</b> Create custom tests with different sections (e.g., coding, aptitude) to evaluate technical and logical skills.</li>
          <li><b>AI-Powered Interview:</b> Set up a preliminary interview with predefined questions to gauge communication and problem-solving abilities.</li>
        </ul>
        <p className="font-semibold pt-4">You can upload the Job Description and Resumes from the main job list after creation.</p>
      </div>
      <div className="flex items-center justify-between gap-4 mt-10">
        <Button onClick={onCancel} variant="secondary">Back to Dashboard</Button>
        <Button onClick={() => onNext({})}>Proceed to Configuration</Button>
      </div>
    </Card>
);
  
// --- Step 3 Component (Resume Screening) ---
const ResumeScreeningPage: FC<JobStepProps> = ({ onNext, onCancel }) => {
    const [skills, setSkills] = useState("");
    const [location, setLocation] = useState("");
    const [keywords, setKeywords] = useState("");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onNext({
        resumeScreeningConfig: { // <-- Name matches API
            skills: skills.split(",").map(s => s.trim()).filter(Boolean),
            location,
            keywords: keywords.split(",").map(s => s.trim()).filter(Boolean),
        },
        });
    };

    return (
        <Card className="max-w-2xl">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Configure Resume Screening (Step 3/5)</h2>
        <p className="text-center text-gray-500 mb-8">Set criteria to automatically filter resumes.</p>
        <form onSubmit={handleSubmit}>
            <Input id="skills" type="text" label="Required Skills (comma-separated)" placeholder="React, Node.js, SQL" value={skills} onChange={(e) => setSkills(e.target.value)} />
            <Input id="location" type="text" label="Preferred Location" placeholder="Pune, Maharashtra" value={location} onChange={(e) => setLocation(e.target.value)} />
            <TextArea id="keywords" label="Keywords to Match (comma-separated)" placeholder="RESTful APIs, Agile, CI/CD" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
            <div className="flex items-center justify-between gap-4 mt-8">
            <Button type="button" onClick={onCancel} variant="secondary">Cancel</Button>
            <Button type="submit">Next: Online Assessment</Button>
            </div>
        </form>
        </Card>
    );
};

// --- Step 4 Component (Online Assessment) ---
const OnlineAssessmentPage: FC<SkippableJobStepProps> = ({ onNext, onSkip, onCancel }) => {
    const [sections, setSections] = useState<Section[]>([{ name: "Logical Reasoning", numQuestions: 10 }]);

    const handleSectionChange = (index: number, field: string, value: string | number) => {
        const newSections = [...sections];
        const val = field === 'numQuestions' ? parseInt(value as string, 10) || 0 : value;
        newSections[index] = { ...newSections[index], [field]: val };
        setSections(newSections);
    };

    const addSection = () => setSections([...sections, { name: "", numQuestions: 5 }]);
    const removeSection = (index: number) => setSections(sections.filter((_, i) => i !== index));

    return (
        <Card className="max-w-3xl">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Setup Online Assessment (Step 4/5)</h2>
        <p className="text-center text-gray-500 mb-8">Define test sections or skip this step.</p>
        {sections.map((section, index) => (
            <div key={index} className="flex items-center gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input id={`section-name-${index}`} label={`Section ${index + 1} Name`} value={section.name} type="text" placeholder="e.g. Coding" onChange={(e) => handleSectionChange(index, "name", e.target.value)} className="flex-grow mb-0" />
            <Input id={`section-questions-${index}`} label="# Questions" type="number" placeholder="10" value={section.numQuestions} onChange={(e) => handleSectionChange(index, "numQuestions", e.target.value)} className="w-32 mb-0" />
            <button type="button" onClick={() => removeSection(index)} className="text-red-500 hover:text-red-700 font-bold mt-6">✖</button>
            </div>
        ))}
        <Button type="button" onClick={addSection} variant="secondary" fullWidth={false} className="mb-8">Add Section</Button>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8">
            <Button type="button" onClick={onCancel} variant="secondary" fullWidth={false}>Cancel</Button>
            <Button type="button" onClick={onSkip} variant="secondary" fullWidth={false}>Skip Step</Button>
            <Button type="button" onClick={() => onNext({ assessmentConfig: { skipped: false, sections } })} fullWidth={false}>Next: AI Interview</Button>
        </div>
        </Card>
    );
};

// --- Step 5 Component (AI Interview) ---
const AIInterviewPage: FC<FinishableJobStepProps> = ({ onFinish, onSkip, onCancel }) => {
    const [questions, setQuestions] = useState(["Tell me about a challenging project you worked on."]);

    const handleQuestionChange = (index: number, value: string) => {
        const newQuestions = [...questions];
        newQuestions[index] = value;
        setQuestions(newQuestions);
    };

    const addQuestion = () => setQuestions([...questions, ""]);
    const removeQuestion = (index: number) => setQuestions(questions.filter((_, i) => i !== index));

    return (
        <Card className="max-w-3xl">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Setup AI Interview (Step 5/5)</h2>
        <p className="text-center text-gray-500 mb-8">Add questions for the automated interview or skip.</p>
        {questions.map((q, index) => (
            <div key={index} className="flex items-center gap-4 mb-4">
            <TextArea id={`question-${index}`} label={`Question ${index + 1}`} value={q} placeholder="Enter interview question" onChange={(e) => handleQuestionChange(index, e.target.value)} rows={2} />
            <button type="button" onClick={() => removeQuestion(index)} className="text-red-500 hover:text-red-700 font-bold mt-6">✖</button>
            </div>
        ))}
        <Button type="button" onClick={addQuestion} variant="secondary" fullWidth={false} className="mb-8">Add Question</Button>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8">
            <Button type="button" onClick={onCancel} variant="secondary" fullWidth={false}>Cancel</Button>
            <Button type="button" onClick={onSkip} variant="secondary" fullWidth={false}>Skip & Finish</Button>
            <Button type="button" onClick={() => onFinish({ interviewConfig: { skipped: false, questions } })} variant="success" fullWidth={false}>Finish Job Creation</Button>
        </div>
        </Card>
    );
};
  
// --- Main Page Component (Controller) ---
export default function NewJobFlowPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const [jobCreationStep, setJobCreationStep] = useState(1);
  const [newJobData, setNewJobData] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Auth Protection ---
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthLoading, isAuthenticated, router]);

  const resetJobFlow = () => {
    setJobCreationStep(1);
    setNewJobData({});
    router.push("/dashboard");
  };

  const handleNextJobStep = (currentStepData: any) => {
    setNewJobData((prev: any) => ({ ...prev, ...currentStepData }));
    setJobCreationStep((prev) => prev + 1);
  };

  const handleSkipAndProceed = (skippedStepData: any) => {
    setNewJobData((prev: any) => ({ ...prev, ...skippedStepData }));
    setJobCreationStep((prev) => prev + 1);
  };

  const handleFinishJobCreation = async (finalStepData: any) => {
    if (!user) {
        alert("You must be logged in to create a job.");
        return;
    }
    
    setIsSubmitting(true);
    const finalData = { ...newJobData, ...finalStepData };
    
    // Construct the payload for your /api/jobs POST route
    const payload = {
      jobTitle: finalData.baseDetails.jobTitle,
      vacancies: finalData.baseDetails.vacancies,
      companyId: user.companyId,
      hrId: user.hrId,
      resumeScreeningConfig: finalData.resumeScreeningConfig,
      assessmentConfig: finalData.assessmentConfig,
      interviewConfig: finalData.interviewConfig,
      // jd is not included
    };

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Job has been successfully created!");
        router.push('/dashboard/jobs'); // <-- FIX: Redirect to job list
      } else {
        const error = await res.json();
        throw new Error(error.message || "Failed to create job");
      }
    } catch (error: any) {
      console.error("Failed to submit job:", error);
      alert(`Error: ${error.message}`);
      setIsSubmitting(false);
    }
  };

  const renderPage = () => {
    switch (jobCreationStep) {
      case 1:
        return (
          <AddJobPage onNext={handleNextJobStep} onCancel={resetJobFlow} />
        );
      case 2:
        return (
          <CustomizationInfoPage
            onNext={handleNextJobStep}
            onCancel={resetJobFlow}
          />
        );
      case 3:
        return (
          <ResumeScreeningPage
            onNext={handleNextJobStep}
            onCancel={resetJobFlow}
          />
        );
      case 4:
        return (
          <OnlineAssessmentPage
            onNext={handleNextJobStep}
            onSkip={() =>
              handleSkipAndProceed({ assessmentConfig: { skipped: true, sections: [] } })
            }
            onCancel={resetJobFlow}
          />
        );
      case 5:
        return (
      <AIInterviewPage
            onFinish={handleFinishJobCreation}
            onSkip={() =>
              handleFinishJobCreation({ interviewConfig: { skipped: true, questions: [] } })
            }
            onCancel={resetJobFlow}
          />
        );
      default:
        resetJobFlow();
        return null;
    }
  };

  if (isAuthLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="w-full flex items-center justify-center py-8 px-4">
      {isSubmitting ? <div>Submitting job, please wait...</div> : renderPage()}
    </div>
  );
}