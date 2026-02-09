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
    const { postId } = body;

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    // Check if already liked
    const existingLike = await db.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: payload.userId
        }
      }
    });

    if (existingLike) {
      // Unlike
      await db.like.delete({
        where: {
          id: existingLike.id
        }
      });

      return NextResponse.json({ liked: false });
    } else {
      // Like
      await db.like.create({
        data: {
          postId,
          userId: payload.userId
        }
      });

      return NextResponse.json({ liked: true });
    }
  } catch (error) {
    console.error('Like post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
