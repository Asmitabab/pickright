// POST /api/jobs/get-jd-upload-url
// Generates a pre-signed S3 URL for uploading a Job Description.

import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// --- Validate environment variables ---
const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_BUCKET_NAME } = process.env;

if (!AWS_REGION) {
  throw new Error("Missing AWS S3 environment variable: AWS_REGION");
}
if (!AWS_ACCESS_KEY_ID) {
  throw new Error("Missing AWS S3 environment variable: AWS_ACCESS_KEY_ID");
}
if (!AWS_SECRET_ACCESS_KEY) {
  throw new Error("Missing AWS S3 environment variable: AWS_SECRET_ACCESS_KEY");
}
if (!S3_BUCKET_NAME) {
  throw new Error("Missing AWS S3 environment variable: S3_BUCKET_NAME");
}

// Configure the S3 client
const s3Client = new S3Client({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * @param {Request} request
 */
export async function POST(request) {
  const authCheck = await verifyAuth();
  if (!authCheck.success) return authCheck.response;
  const { user } = authCheck;
  
  const { fileName, fileType } = await request.json();

  if (!fileName || !fileType) {
    return NextResponse.json({ success: false, error: 'fileName and fileType are required' }, { status: 400 });
  }
  
  // Save JDs in their own 'folder' for organization
  // We don't need the jobId in the path, as the path will be saved
  // in the JobOpening document itself.
  const s3Key = `job-descriptions/${user.companyId}/${Date.now()}-${fileName}`;

  try {
    const command = new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: s3Key,
      ContentType: fileType,
    });

    // Generate the pre-signed URL
    const uploadUrl = await getSignedUrl(s3Client, command, {
      expiresIn: 3600, // URL expires in 1 hour
    });

    return NextResponse.json(
      { success: true, 
        data: {
          uploadUrl: uploadUrl,
          s3Path: s3Key // The path we will save in our DB
        } 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error generating signed URL for JD:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}