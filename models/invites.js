import mongoose from 'mongoose';

const InvitesSchema = new mongoose.Schema({
  inviteId: {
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
  email: {
    type: String,
    required: true,
  },
  phoneNo: {
    type: String,
  },
  questionSetId: {
    type: String,
    required: true,
  },
  dateOfInvitation: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['Pending', 'Started', 'Submitted'],
    default: 'Pending',
  },
}, { timestamps: true });

export default mongoose.models.Invites || mongoose.model('Invites', InvitesSchema);
