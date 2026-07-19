import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { firebaseUid, email, name } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email required' },
        { status: 400 }
      );
    }

    let user = await db.findUserByEmail(email);

    if (!user) {
      // Auto-create user if doesn't exist (matching Firebase user)
      user = await db.createUser(name || 'User', email, 'MEMBER');
    }

    await createSession(user.id, user.email, user.name, user.role);

    return NextResponse.json(
      {
        success: true,
        message: 'Session created',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Session creation failed' },
      { status: 500 }
    );
  }
}