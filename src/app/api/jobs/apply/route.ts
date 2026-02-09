import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const { jobId, coverLetter, resumeUrl } = body;

    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 });
    }

    // Check if already applied
    const existingApplication = await db.jobApplication.findUnique({
      where: {
        jobId_userId: {
          jobId,
          userId: payload.userId
        }
      }
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: 'You have already applied to this job' },
        { status: 400 }
      );
    }

    const application = await db.jobApplication.create({
      data: {
        jobId,
        userId: payload.userId,
        coverLetter,
        resumeUrl
      },
      include: {
        job: {
          include: {
            company: true
          }
        }
      }
    });

    return NextResponse.json({ application });
  } catch (error) {
    console.error('Apply to job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
