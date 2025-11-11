// We are adding the 'password' field to your HR schema.

import mongoose from 'mongoose';

const HrSchema = new mongoose.Schema({
  hrId: {
    type: String,
    required: [true, 'HR ID is required.'],
    unique: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required.'],
  },
  personalEmail: {
    type: String,
    required: [true, 'Personal email is required.'],
    unique: true,
    match: [/.+\@.+\..+/, 'Please fill a valid email address'],
  },
  companyEmail: {
    type: String,
    required: [true, 'Company email is required.'],
    unique: true,
    match: [/.+\@.+\..+/, 'Please fill a valid email address'],
  },
  phoneNo: {
    type: String,
    required: [true, 'Phone number is required.'],
  },
  companyId: {
    type: String,
    required: [true, 'Company ID is required.'],
  },
  joiningDate: {
    type: Date,
    default: Date.now,
  },
  password: {
    type: String,
    required: [true, 'Password is required.'],
    minlength: 6,
    select: false
  },
});

export default mongoose.models.Hr || mongoose.model('Hr', HrSchema);
