import mongoose from 'mongoose';

// A section can contain multiple questions
const QuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ['MCQ', 'Coding', 'Text'], required: true },
  options: [String], // For MCQ
  correctAnswer: String, // For MCQ
}, { _id: false });

const SectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  questions: [QuestionSchema],
}, { _id: false });

const QuestionSetSchema = new mongoose.Schema({
  questionSetId: {
    type: String,
    required: true,
    unique: true
  },
  jobId: {
    type: String,
    required: true,
  },
  companyId: {
    type: String,
    required: true,
  },
  jobTitle: {
    type: String,
  },
  sections: [SectionSchema], // Array of sections
}, { timestamps: true });

export default mongoose.models.QuestionSet || mongoose.model('QuestionSet', QuestionSetSchema);
