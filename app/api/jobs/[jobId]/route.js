// GET /api/jobs/[jobId] (Get a single job)
// PUT /api/jobs/[jobId] (Update a single job)
// DELETE /api/jobs/[jobId] (Delete a single job)

import dbConnect from '@/lib/mongodb';
import JobOpenings from '@/models/JobOpenings';
import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';

// --- GET Function (Unchanged) ---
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

    return NextResponse.json({ success: true, data: job }, { status: 200 });
  } catch (error) {
    console.error('Error fetching job:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

// --- PUT Function (Unchanged from last step, but CRITICAL) ---
/**
 * @param {Request} request
 * @param {{ params: { jobId: string } }} context
 */
export async function PUT(request, context) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck.response;
  const { user } = authCheck;

  const { jobId } = context.params;
  
  try {
    await dbConnect();
    const body = await request.json();

    // --- CRITICAL: Use '$set' to merge data ---
    // This allows the "Upload JD" button to only update the 'jd' field
    // without deleting all the other job configurations.
    const updatedJob = await JobOpenings.findOneAndUpdate(
      { 
        jobId: jobId, 
        companyId: user.companyId 
      },
      { $set: body }, // <-- THIS IS THE KEY
      { new: true, runValidators: true } 
    );

    if (!updatedJob) {
      return NextResponse.json(
        { success: false, error: 'Job not found or unauthorized' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updatedJob }, { status: 200 });
  } catch (error) {
    console.error('Error updating job:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}

// --- DELETE Function (Unchanged) ---
/**
 * @param {Request} request
 * @param {{ params: { jobId: string } }} context
 */
export async function DELETE(request, context) {
    const authCheck = await verifyAuth();
    if (!authCheck.success) return authCheck.response;
    const { user } = authCheck;

    const { jobId } = context.params;

    try {
        await dbConnect();

        const deletedJob = await JobOpenings.findOneAndDelete({
            jobId: jobId,
            companyId: user.companyId
        });

        if (!deletedJob) {
            return NextResponse.json(
                { success: false, error: 'Job not found or unauthorized' },
                { status: 404 }
            );
        }
        
        return NextResponse.json({ success: true, message: "Job deleted" }, { status: 200 });
    } catch (error) {
        console.error('Error deleting job:', error);
        return NextResponse.json(
            { success: false, error: 'Server Error' },
            { status: 500 }
    );
  }
}