import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - Fetch all jobs
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const jobs = await db.job.findMany({
      where: { status: 'active' },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logo: true,
            location: true,
            industry: true
          }
        },
        applications: {
          where: { userId: payload.userId },
          select: {
            id: true,
            status: true
          }
        },
        creator: {
          select: {
            id: true,
            name: true,
            profilePic: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error('Fetch jobs error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST - Create a new job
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
    const {
      title,
      description,
      location,
      salaryMin,
      salaryMax,
      currency,
      jobType,
      experience,
      skills,
      companyId
    } = body;

    if (!title || !description || !companyId) {
      return NextResponse.json(
        { error: 'Title, description, and company are required' },
        { status: 400 }
      );
    }

    const job = await db.job.create({
      data: {
        title,
        description,
        location,
        salaryMin,
        salaryMax,
        currency: currency || 'USD',
        jobType,
        experience,
        skills: skills ? JSON.stringify(skills) : null,
        companyId,
        createdBy: payload.userId,
        status: 'active'
      },
      include: {
        company: true,
        creator: {
          select: {
            id: true,
            name: true,
            profilePic: true
          }
        }
      }
    });

    return NextResponse.json({ job });
  } catch (error) {
    console.error('Create job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
