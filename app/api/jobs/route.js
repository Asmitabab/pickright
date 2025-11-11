// POST /api/jobs (create a new job)
// GET /api/jobs (get all jobs for the HR's company)
import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import EvaluationStatus from '@/models/EvaluationStatus';

export async function POST(request) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck.response;
  const { user } = authCheck;

  try {
    await dbConnect();
    const body = await request.json();
    const newJobId = `${user.companyId}_${Date.now()}`;

    const newJob = new JobOpenings({
      jobId: newJobId,
      hrId: user.hrId,
      companyId: user.companyId,
      jobTitle: body.jobTitle,
      vacancies: body.vacancies,
      testingRequirements: body.resumeScreeningConfig, 
      assessmentConfig: body.assessmentConfig, 
      interviewConfig: body.interviewConfig,
      testingSteps: { 
        resumeScreening: !!body.resumeScreeningConfig,
        quiz: !!body.assessmentConfig && !body.assessmentConfig.skipped,
        aiVoiceCall: !!body.interviewConfig && !body.interviewConfig.skipped,
      },
    });
    
    await newJob.save();

    const newStatus = new EvaluationStatus({
        jobId: newJobId,
        companyId: user.companyId,
        // --- THE FIX IS HERE (add a space) ---
        status: 'Not Started', 
        currentInsight: 'Job created. Resumes can now be uploaded.'
    });
    await newStatus.save();

    return NextResponse.json(
      { success: true, data: newJob },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

// --- GET Function (Unchanged) ---
export async function GET(request) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck.response;
  const { user } = authCheck;

  try {
    await dbConnect();

    const jobsWithStatus = await JobOpenings.aggregate([
      {
        $match: { companyId: user.companyId }
      },
      {
        $sort: { date: -1 }
      },
      {
        $lookup: {
          from: 'evaluationstatuses',
          localField: 'jobId',
          foreignField: 'jobId',
          as: 'evaluation'
        }
      },
      {
        $unwind: {
          path: '$evaluation',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
           status: { $ifNull: [ "$evaluation.status", "Not Started" ] }
        }
      }
    ]);

    return NextResponse.json({ success: true, data: jobsWithStatus }, { status: 200 });
  } catch (error) {
    console.error('Error fetching jobs with status:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}