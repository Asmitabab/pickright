// POST /api/auth/register
// Creates a new HR user and their company if it doesn't exist.

import dbConnect from '@/lib/mongodb';
import Hr from '@/models/Hr';
import Companies from '@/models/Companies';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

// In app/api/auth/register/route.js

// ... imports

export async function POST(request) {
  try {
    await dbConnect();

    // 1. Get data from the form
    const { name, personalEmail, companyEmail, phoneNo, password, companyName } = await request.json();

    // 2. Validation
    if (!name || !personalEmail || !companyEmail || !phoneNo || !password || !companyName) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }

    // ... Check for existingUser ...

    // 3. Find or Create Company by NAME
    let company = await Companies.findOne({ companyName });
    let companyId;

    if (!company) {
      // Create a new company if it doesn't exist
      companyId = `${companyName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
      company = new Companies({ companyId, companyName });
      await company.save();
    } else {
      companyId = company.companyId;
    }

    // 4. User Creation
    const hashedPassword = await bcrypt.hash(password, 10);
    const hrId = `${companyId}_${Date.now()}`;

    const newUser = new Hr({
      hrId,
      name,
      personalEmail,
      companyEmail,
      phoneNo,
      companyId, // Use the companyId we found or created
      password: hashedPassword,
    });

    await newUser.save();
    // ... rest of the file

    // Don't return the password
    newUser.password = undefined;

    return NextResponse.json(
      { success: true, data: newUser },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
