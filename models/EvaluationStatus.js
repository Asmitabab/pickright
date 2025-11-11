import mongoose from 'mongoose';

const EvaluationStatusSchema = new mongoose.Schema({
  // Link to the job
  jobId: {
    type: String,
    required: true,
    unique: true,
  },
  companyId: {
    type: String,
    required: true,
  },
  // The overall status of the evaluation
  status: {
    type: String,
    enum: [
      'Not Started',
      'Resumes Uploaded', // <-- ADDED
      'Parsing Resumes', 
      'Scheduling Quizzes', 
      'AI Interviews Pending', 
      'Completed'
    ],
    default: 'Not Started',
  },
  // Add a field to store the S3 path
  resumeSourceS3Path: {
    type: String,
    default: ''
  },
  // Short insights provided by the AI service
  currentInsight: {
    type: String,
    default: 'Evaluation has not been started.',
  },
  // A log of all past insights/steps
  history: [{
    timestamp: { type: Date, default: Date.now },
    message: String,
  }],
  
  // Progress tracking (e.g., 50/100 resumes parsed)
  progress: {
    current: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },

}, { timestamps: true });

export default mongoose.models.EvaluationStatus || mongoose.model('EvaluationStatus', EvaluationStatusSchema);