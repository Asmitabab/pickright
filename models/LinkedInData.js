import mongoose from 'mongoose';

const LinkedInDataSchema = new mongoose.Schema({
  applicationId: {
    type: String,
    required: true,
    unique: true
  },
  jobId: {
    type: String,
    required: true
  },
  fullName: {
    type: String
  },
  experience: {
    type: [String] // e.g., ["Software Engineer at Google", "Intern at Microsoft"]
  },
  school: {
    type: String
  },
  university: {
    type: String
  },
  pastOrganizations: {
    type: [String]
  },
  noOfConnections: {
    type: String // e.g., "500+"
  },
  other: {
    type: mongoose.Schema.Types.Mixed // For any other scraped data
  }
}, { timestamps: true });

export default mongoose.models.LinkedInData || mongoose.model('LinkedInData', LinkedInDataSchema);
