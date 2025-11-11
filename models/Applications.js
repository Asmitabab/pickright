import mongoose from 'mongoose';

const ApplicationSchema = new mongoose.Schema({
  applicationId: {
    type: String,
    required: true,
    unique: true,
  },
  jobId: {
    type: String,
    required: true,
  },
  companyId: {
    type: String,
    required: true,
  },
  // Basic candidate info
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
  },
  // Status tracking
  status: {
    type: String,
    enum: ['Applied', 'Screening', 'Quiz', 'Interview', 'Shortlisted', 'Rejected'],
    default: 'Applied',
  },
  // Scores from various steps
  scores: {
    screening: { type: Number, default: 0 },
    quiz: { type: Number, default: 0 },
    interview: { type: Number, default: 0 },
  },
  // Final decision
  isRecommended: {
    type: Boolean,
    default: false,
  },
  isRejected: {
    type: Boolean,
    default: false,
  },
  
}, { timestamps: true });

// Index for faster queries
ApplicationSchema.index({ jobId: 1, companyId: 1 });

export default mongoose.models.Applications || mongoose.model('Applications', ApplicationSchema);