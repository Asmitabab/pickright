import mongoose from 'mongoose';

const SkillScoreSchema = new mongoose.Schema({
  skill: { type: String },
  score: { type: Number } // Average score for this skill
}, { _id: false });

const OverallStatsSchema = new mongoose.Schema({
  jobId: {
    type: String,
    required: true,
    unique: true
  },
  numberOfApplicants: {
    type: Number,
    default: 0
  },
  numberOfShortlistedApplicants: {
    type: Number,
    default: 0
  },
  skillsScore: [SkillScoreSchema], // Aggregated skills data
}, { timestamps: true });

export default mongoose.models.OverallStats || mongoose.model('OverallStats', OverallStatsSchema);
