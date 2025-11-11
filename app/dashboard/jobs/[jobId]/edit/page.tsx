"use client";

import React, { useState, FC, FormEvent, ChangeEvent, ReactNode, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Card from "@/app/components/ui/card";
import Input from "@/app/components/ui/input";
import Button from "@/app/components/ui/button";
import TextArea from "@/app/components/ui/textarea";
import { useAuth } from "@/app/context/AuthContext";

// --- Types ---
interface Section {
  name: string;
  numQuestions: number;
}
interface EditJobState {
  baseDetails: {
    jobTitle: string;
    vacancies: number;
    jd: string; 
  };
  testingRequirements: {
    skills: string[];
    location: string;
    keywords: string[];
  };
  assessmentConfig: {
    skipped: boolean;
    sections: Section[];
  };
  interviewConfig: {
    skipped: boolean;
    questions: string[];
  };
}
// --- Interfaces ---
interface JobStepProps {
  onNext: (data: any) => void;
  onCancel: () => void;
  defaultData: any;
}
interface SkippableJobStepProps extends JobStepProps {
  onSkip: () => void;
}
interface FinishableJobStepProps {
  onFinish: (data: any) => void;
  onSkip: () => void;
  onCancel: () => void;
  defaultData: any;
}

// --- Step 1 Component (Edit Job Details) ---
const EditJobPage: FC<JobStepProps> = ({ onNext, onCancel, defaultData }) => {
  const [jobTitle, setJobTitle] = useState(defaultData?.jobTitle || "");
  const [vacancies, setVacancies] = useState(defaultData?.vacancies || 1);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!jobTitle || !vacancies) {
      alert("Job Title and Vacancies are required.");
      return;
    }
    
    onNext({
      baseDetails: { 
        jobTitle, 
        vacancies, 
        jd: defaultData?.jd || "" // Preserve existing JD path
      },
    });
  };
  
  return (
    <Card className="max-w-2xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Edit Job (Step 1/5)</h2>
      <p className="text-center text-gray-500 mb-8">Update the basic details.</p>
      <form onSubmit={handleSubmit}>
        <Input id="jobTitle" type="text" label="Job Title" placeholder="e.g., Senior React Developer" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
        <Input id="vacancies" type="number" label="Number of Vacancies" placeholder="e.g., 5" value={vacancies} onChange={(e) => setVacancies(parseInt(e.target.value) || 1)} />
        
        {/* JD Upload is removed. It's handled on the main jobs page. */}
        {defaultData?.jd && (
          <p className="text-xs text-green-700 mt-2">
            Current JD: {defaultData.jd.split('/').pop()}
          </p>
        )}

        <div className="flex items-center justify-between gap-4 mt-8">
          <Button type="button" onClick={onCancel} variant="secondary">Cancel</Button>
          <Button type="submit">Next: Customize Process</Button>
        </div>
      </form>
    </Card>
  );
};

// --- Step 2 Component (Info Page) ---
const CustomizationInfoPage: FC<JobStepProps> = ({ onNext, onCancel, defaultData }) => (
    <Card className="max-w-3xl">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Customize Your Shortlisting Process</h2>
      <p className="text-center text-gray-500 mb-8">Update the hiring steps for this job.</p>
      <div className="flex items-center justify-between gap-4 mt-10">
        <Button onClick={onCancel} variant="secondary">Back to Jobs List</Button>
        <Button onClick={() => onNext({})}>Proceed to Configuration</Button>
      </div>
    </Card>
);
  
// --- Step 3 Component (Resume Screening) ---
const ResumeScreeningPage: FC<JobStepProps> = ({ onNext, onCancel, defaultData }) => {
    const [skills, setSkills] = useState(defaultData?.skills?.join(', ') || "");
    const [location, setLocation] = useState(defaultData?.location || "");
    const [keywords, setKeywords] = useState(defaultData?.keywords?.join(', ') || "");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onNext({
        testingRequirements: { 
            skills: skills.split(",").map((s: string) => s.trim()).filter(Boolean),
            location,
            keywords: keywords.split(",").map((s: string) => s.trim()).filter(Boolean),
        },
        });
    };

    return (
        <Card className="max-w-2xl">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Configure Resume Screening (Step 3/5)</h2>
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
const OnlineAssessmentPage: FC<SkippableJobStepProps> = ({ onNext, onSkip, onCancel, defaultData }) => {
    const [sections, setSections] = useState<Section[]>(
      (defaultData?.sections && defaultData.sections.length > 0) 
        ? defaultData.sections 
        : [{ name: "Logical Reasoning", numQuestions: 10 }]
    );

    const handleSectionChange = (index: number, field: keyof Section, value: string | number) => {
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
        {sections.map((section: Section, index: number) => (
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
const AIInterviewPage: FC<FinishableJobStepProps> = ({ onFinish, onSkip, onCancel, defaultData }) => {
    const [questions, setQuestions] = useState<string[]>(
      (defaultData?.questions && defaultData.questions.length > 0)
        ? defaultData.questions 
        : ["Tell me about a challenging project you worked on."]
    );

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
        {questions.map((q: string, index: number) => (
            <div key={index} className="flex items-center gap-4 mb-4">
            <TextArea id={`question-${index}`} label={`Question ${index + 1}`} value={q} placeholder="Enter interview question" onChange={(e) => handleQuestionChange(index, e.target.value)} rows={2} />
            <button type="button" onClick={() => removeQuestion(index)} className="text-red-500 hover:text-red-700 font-bold mt-6">✖</button>
            </div>
        ))}
        
        <Button type="button" onClick={addQuestion} variant="secondary" fullWidth={false} className="mb-8">Add Question</Button>
        
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8">
            <Button type="button" onClick={onCancel} variant="secondary" fullWidth={false}>Cancel</Button>
            <Button type="button" onClick={onSkip} variant="secondary" fullWidth={false}>Skip & Update Job</Button>
            <Button type="button" onClick={() => onFinish({ interviewConfig: { skipped: false, questions } })} variant="success" fullWidth={false}>Update Job</Button>
        </div>
        </Card>
    );
};
  
// --- Main Page Component (Controller) ---
export default function EditJobFlowPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.jobId as string;
  const { user, isLoading: isAuthLoading, isAuthenticated } = useAuth();
  
  const [jobCreationStep, setJobCreationStep] = useState(1);
  const [jobData, setJobData] = useState<Partial<EditJobState>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Auth Protection Effect ---
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthLoading, isAuthenticated, router]);

  // --- Data Fetching Effect ---
  useEffect(() => {
    if (!jobId || !user) return; 

    const fetchJobData = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        if (!res.ok) {
          throw new Error("Failed to fetch job data");
        }
        const { data } = await res.json();
        
        setJobData({
          baseDetails: { 
            jobTitle: data.jobTitle, 
            vacancies: data.vacancies, 
            jd: data.jd 
          },
          testingRequirements: data.testingRequirements || { skills: [], location: '', keywords: [] },
          assessmentConfig: data.assessmentConfig || { skipped: true, sections: [] }, 
          interviewConfig: data.interviewConfig || { skipped: true, questions: [] }
        });

      } catch (error) {
        console.error("Fetch Error:", error);
        alert("Failed to load job data. Redirecting to jobs list.");
        router.push("/dashboard/jobs");
      }
      setIsLoading(false);
    };

    fetchJobData();
  }, [jobId, user, router]);

  const resetJobFlow = () => {
    router.push("/dashboard/jobs");
  };

  const handleNextJobStep = (currentStepData: any) => {
    setJobData((prev) => ({ ...prev, ...currentStepData }));
    setJobCreationStep((prev) => prev + 1);
  };

  const handleSkipAndProceed = (skippedStepData: any) => {
    setJobData((prev) => ({ ...prev, ...skippedStepData }));
    setJobCreationStep((prev) => prev + 1);
  };

  const handleUpdateJob = async (finalStepData: any) => {
    if (!user) {
        alert("You must be logged in.");
        return;
    }
    
    setIsSubmitting(true);
    const finalData = { ...jobData, ...finalStepData };
    
    const payload = {
      jobTitle: finalData.baseDetails?.jobTitle, 
      jd: finalData.baseDetails?.jd, // This is the S3 path
      vacancies: finalData.baseDetails?.vacancies,
      testingRequirements: finalData.testingRequirements, 
      assessmentConfig: finalData.assessmentConfig,
      interviewConfig: finalData.interviewConfig,
      testingSteps: { 
        resumeScreening: !!finalData.testingRequirements,
        quiz: !!finalData.assessmentConfig && !finalData.assessmentConfig.skipped,
        aiVoiceCall: !!finalData.interviewConfig && !finalData.interviewConfig.skipped,
      }
    };

    try {
      const res = await fetch(`/api/jobs/${jobId}`, { 
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Job has been successfully updated!");
        router.push('/dashboard/jobs'); // <-- Redirect to job list
      } else {
        const error = await res.json();
        throw new Error(error.message || "Failed to update job");
      }
    } catch (error: any) {
      console.error("Failed to submit job:", error);
      alert(`Error: ${error.message}`);
      setIsSubmitting(false);
    }
  };

  const renderPage = () => {
    if (isLoading || isAuthLoading || !user || !jobData.baseDetails) {
       return <div className="min-h-screen flex items-center justify-center">Loading job data...</div>;
    }

    switch (jobCreationStep) {
      case 1:
        return (
          <EditJobPage 
            onNext={handleNextJobStep} 
            onCancel={resetJobFlow} 
            defaultData={jobData.baseDetails} 
          />
        );
      case 2:
        return (
          <CustomizationInfoPage
            onNext={handleNextJobStep}
            onCancel={resetJobFlow}
            defaultData={{}} 
          />
        );
      case 3:
        return (
          <ResumeScreeningPage
            onNext={handleNextJobStep}
            onCancel={resetJobFlow}
            defaultData={jobData.testingRequirements} 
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
            defaultData={jobData.assessmentConfig}
          />
        );
      case 5:
        return (
      <AIInterviewPage
            onFinish={handleUpdateJob} 
            onSkip={() =>
              handleUpdateJob({ interviewConfig: { skipped: true, questions: [] } })
            }
            onCancel={resetJobFlow}
            defaultData={jobData.interviewConfig}
          />
        );
      default:
        resetJobFlow();
        return null;
    }
  };

  return (
    <div className="w-full flex items-center justify-center py-8 px-4">
      {isSubmitting ? <div>Updating job, please wait...</div> : renderPage()}
    </div>
  );
}