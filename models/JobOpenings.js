// This is the model for your JobOpenings collection.

import mongoose from 'mongoose';

const ResumeScreeningReqSchema = new mongoose.Schema({
  minimumExp: { type: Number, default: 0 },
  skills: { type: [String], default: [] },
  location: { type: String, default: '' },
  keywords: { type: [String], default: [] },
  weightage: new mongoose.Schema({
    screening: { type: Number, default: 50 },
    quiz: { type: Number, default: 30 },
    aiVoiceCall: { type: Number, default: 20 },
  }),
  instructionsForVoiceChat: { type: [String], default: [] },
}, { _id: false }); // <-- Added _id: false

const TestingStepsSchema = new mongoose.Schema({
  resumeScreening: { type: Boolean, default: true },
  quiz: { type: Boolean, default: false },
  aiVoiceCall: { type: Boolean, default: false },
}, { _id: false }); // <-- Added _id: false

// --- NEW: Schema for Assessment Config ---
const AssessmentSectionSchema = new mongoose.Schema({
  name: String,
  numQuestions: Number,
}, { _id: false });

const AssessmentConfigSchema = new mongoose.Schema({
  skipped: { type: Boolean, default: true },
  sections: [AssessmentSectionSchema],
}, { _id: false }); // <-- Added _id: false

// --- NEW: Schema for Interview Config ---
const InterviewConfigSchema = new mongoose.Schema({
  skipped: { type: Boolean, default: true },
  questions: [String],
}, { _id: false }); // <-- Added _id: false


const JobOpeningsSchema = new mongoose.Schema({
  jobId: {
    type: String,
    required: [true, 'Job ID is required.'],
    unique: true,
  },
  companyId: {
    type: String,
    required: [true, 'Company ID is required.'],
  },
  jobTitle: {
    type: String,
    required: [true, 'Job title is required.'],
  },
  jd: { type: String }, // Job Description (S3 Path)
  hrId: {
    type: String,
    required: [true, 'HR ID is required.'],
  },
  vacancies: {
    type: Number,
    default: 1,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  testingRequirements: ResumeScreeningReqSchema,
  testingSteps: TestingStepsSchema,
  
  // --- ADDED THESE FIELDS ---
  assessmentConfig: AssessmentConfigSchema,
  interviewConfig: InterviewConfigSchema,
  
  oaQuestions: { type: String }, // Assuming this is an ID to a QuestionSet
});

export default mongoose.models.JobOpenings || mongoose.model('JobOpenings', JobOpeningsSchema);