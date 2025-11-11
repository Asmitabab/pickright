import mongoose from 'mongoose';

const SummarySchema = new mongoose.Schema({
  summaryId: {
    type: String,
    required: true,
    unique: true
  },
  companyId: {
    type: String,
    required: true
  },
  jobId: {
    type: String,
    required: true
  },
  applicationId: {
    type: String,
    required: true,
    unique: true
  },
  resumeScreeningResult: {
    type: String,
    default: 'Pending'
  },
  resumeSummary: {
    type: String,
    default: ''
  },
  quizResponseSummary: {
    type: String,
    default: ''
  },
  aiVoiceCallSummary: {
    type: String,
    default: ''
  },
  linkedInSummary: {
    type: String,
    default: ''
  },
  overallAssessmentForHrInterview: {
    type: Boolean,
    default: false
  },
}, { timestamps: true });

export default mongoose.models.Summary || mongoose.model('Summary', SummarySchema);
