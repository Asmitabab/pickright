import mongoose from 'mongoose';

const AnswerSchema = new mongoose.Schema({
  question: { type: String },
  answer: { type: String }, // User's answer
  isCorrect: { type: Boolean }
}, { _id: false });

const QuizResponsesSchema = new mongoose.Schema({
  responseId: {
    type: String,
    required: true,
    unique: true
  },
  applicationId: {
    type: String,
    required: true,
  },
  jobId: {
    type: String,
    required: true,
  },
  inviteId: {
    type: String,
    required: true
  },
  tabSwitchingCount: {
    type: Number,
    default: 0
  },
  awayTime: {
    type: Number, // Total seconds
    default: 0
  },
  answers: [AnswerSchema],
  score: {
    type: Number
  }
}, { timestamps: true });

export default mongoose.models.QuizResponses || mongoose.model('QuizResponses', QuizResponsesSchema);
