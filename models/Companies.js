import mongoose from 'mongoose';

const CompaniesSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: [true, 'Company name is required.'],
  },
  companyId: {
    type: String,
    required: [true, 'Company ID is required.'],
    unique: true,
  },
  sizeOfCompany: {
    type: String,
  },
}, { timestamps: true });

export default mongoose.models.Companies || mongoose.model('Companies', CompaniesSchema);
