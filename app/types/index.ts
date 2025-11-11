export interface Job {
  _id: string; // From MongoDB
  id: string; // Original ID if you still use it
  title: string;
  date: string; // <-- Renamed from datePosted to match your model
  vacancies?: number;
}

export interface Applicant {
  name: string;
  email: string;
  phone: string;
  isRecommended: boolean;
  isRejected: boolean;
  skills: { [key: string]: number };
  testScores: { [key: string]: number };
}

// This type should match the user object from your /api/auth/me route
// In app/types/index.ts
export interface User {
  hrId: string;       // Changed from id
  companyId: string;  // Added
  name: string;
  email: string;
  // companyName is not in your token payload
}

// For the mock analysis data you had
export interface JobAnalysisData {
    totalApplicants: number;
    shortlistedApplicants: number;
    experience: { [key: string]: number };
    shortlistedExperience: { [key: string]: number };
    allAvgScores: { [key: string]: number };
    shortlistedAvgScores: { [key: string]: number };
    shortlistedHighestScores: { [key: string]: number };
    shortlistedSkillScores: { [key: string]: number };
}