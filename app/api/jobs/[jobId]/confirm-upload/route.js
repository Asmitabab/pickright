// POST /api/jobs/[jobId]/confirm-upload
// Confirms that the S3 upload is complete and updates the job status.

import dbConnect from '@/lib/mongodb';
import EvaluationStatus from '@/models/EvaluationStatus';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

export async function POST(request, { params }) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck;
  
  const { user } = authCheck;
  const { jobId } = params;
  const { s3Path } = await request.json(); // The S3 path of the uploaded file

  if (!s3Path) {
    return NextResponse.json({ success: false, error: 'S3 path is required' }, { status: 400 });
  }

  try {
    await dbConnect();
    
    // Find the job's EvaluationStatus and update it
    const updatedStatus = await EvaluationStatus.findOneAndUpdate(
      { jobId: jobId, companyId: user.companyId },
      { 
        status: 'Resumes Uploaded', // <-- Set the new status
        resumeSourceS3Path: s3Path, // <-- Save the S3 path
        currentInsight: 'Resumes successfully uploaded. Ready for evaluation.',
        $push: { history: { message: `Resumes uploaded to ${s3Path}` } }
      },
      { new: true, upsert: true } // Create if it doesn't exist
    );

    if (!updatedStatus) {
       return NextResponse.json({ success: false, error: 'Job not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedStatus }, { status: 200 });
  } catch (error) {
    console.error('Error confirming upload:', error);
    return NextResponse.json({ success: false, error: 'Server Error' }, { status: 500 });
  }
}