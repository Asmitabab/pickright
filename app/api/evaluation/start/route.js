import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import EvaluationStatus from '@/models/EvaluationStatus';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

export async function POST(request) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck.response;
  const { user } = authCheck;

  const { jobId } = await request.json(); 
  // ... (rest of the function is correct) ...
  if (!jobId) { 
    return NextResponse.json(
      { success: false, error: 'Job ID is required' },
      { status: 400 }
    );
  }
  
  const AI_SERVICE_URL = process.env.AI_SERVICE_URL_START_EVAL;
  
  if (!AI_SERVICE_URL) {
     return NextResponse.json(
      { success: false, error: 'AI Service URL is not configured' },
      { status: 500 }
    );
  }

  try {
    await dbConnect();
    
    const job = await JobOpenings.findOne({ 
      jobId: jobId, 
      companyId: user.companyId 
    });
    
    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found or unauthorized' },
        { status: 404 }
      );
    }

    const evalStatus = await EvaluationStatus.findOne({ 
      jobId: jobId, 
      companyId: user.companyId 
    });

    if (!evalStatus || evalStatus.status !== 'Resumes Uploaded' || !evalStatus.resumeSourceS3Path) {
      return NextResponse.json(
        { success: false, error: 'No resumes have been uploaded for this job, or evaluation has already started.' },
        { status: 400 }
      );
    }
    const resumeSource = evalStatus.resumeSourceS3Path;
    
    const status = await EvaluationStatus.findOneAndUpdate(
      { jobId: jobId },
      { 
        status: 'Parsing Resumes',
        currentInsight: 'Sent request to AI service. Pending confirmation...',
        $push: { history: { message: 'Evaluation started by HR.' } }
      },
      { new: true }
    );

    fetch(AI_SERVICE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: jobId,
        companyId: user.companyId,
        resumeSource: resumeSource,
        jobRequirements: job.testingRequirements
      }),
    }).catch(err => {
      console.error('Failed to trigger AI service:', err.message);
    });

    return NextResponse.json(
      { success: true, message: 'Evaluation started!', data: status },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error starting evaluation:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}