import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import Applications from '@/models/Applications';
import Summary from '@/models/summary';
import OverallStats from '@/models/OverallStats';
import EvaluationStatus from '@/models/EvaluationStatus';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

/**
 * @param {Request} request
 * @param {{ params: { jobId: string } }} context
 */
export async function GET(request, context) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck.response;
  const { user } = authCheck;
  
  const { jobId } = context.params;

  try {
    await dbConnect();
    // ... (rest of the function is correct) ...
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
    const applications = await Applications.find({ 
      jobId: jobId, 
      companyId: user.companyId 
    });
    const applicationIds = applications.map(app => app.applicationId);
    const summaries = await Summary.find({ 
      applicationId: { $in: applicationIds } 
    });
    const stats = await OverallStats.findOne({ jobId: jobId });
    const evaluationStatus = await EvaluationStatus.findOne({ jobId: jobId });
    const dashboardData = {
      job,
      applications,
      summaries,
      stats: stats || { numberOfApplicants: 0, numberOfShortlistedApplicants: 0, skillsScore: [] },
      evaluation: evaluationStatus || { status: 'Not Started', currentInsight: 'N/A', history: [] }
    };

    return NextResponse.json({ success: true, data: dashboardData }, { status: 200 });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}