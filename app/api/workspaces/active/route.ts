import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { setWorkspaceCookie, getWorkspaceCookie, deleteWorkspaceCookie } from '@/lib/cookies';

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    let internalUserId = null;
    const user = await db.findUserByClerkId(userId);
    if (user) {
      internalUserId = user.id;
    }

    // Try to get workspace from cookie first
    const cookieWorkspace = await getWorkspaceCookie();
    if (cookieWorkspace) {
      // Validate that the workspace in cookie exists and belongs to this user
      const workspaceDb = await db.findWorkspaceById(cookieWorkspace.id);
      if (workspaceDb && (!(workspaceDb as any).userId || (workspaceDb as any).userId === internalUserId)) {
        return NextResponse.json({
          success: true,
          workspace: cookieWorkspace,
          source: 'cookie',
        });
      } else {
        // Clear wrong/stale cookie for user isolation
        await deleteWorkspaceCookie();
      }
    }

    // Fallback to most recent workspace from database for this user
    const workspace = await db.getMostRecentWorkspace(internalUserId || undefined);
    if (!workspace) {
      return NextResponse.json(
        { success: false, message: 'No workspace found' },
        { status: 404 }
      );
    }

    // Set cookie for future requests
    await setWorkspaceCookie(workspace as any);

    return NextResponse.json({
      success: true,
      workspace,
      source: 'database',
    });
  } catch (error: any) {
    console.error('Error fetching active workspace:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch workspace' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { workspaceId, name, industry, stage, revenue, growth, customers, teamSize } = body;

    if (!workspaceId) {
      return NextResponse.json(
        { success: false, message: 'Workspace ID is required' },
        { status: 400 }
      );
    }

    // If full workspace data is provided, set it directly
    if (name && industry && stage) {
      const workspace = {
        id: workspaceId,
        name,
        industry,
        stage,
        revenue: revenue || '',
        growth: growth || '',
        customers: customers || '',
        teamSize: teamSize || '',
      };
      
      await setWorkspaceCookie(workspace);
      
      return NextResponse.json({
        success: true,
        workspace,
        source: 'cookie',
      });
    }

    // Otherwise, fetch from database and set cookie
    const workspace = await db.findWorkspaceById(workspaceId);
    if (!workspace) {
      return NextResponse.json(
        { success: false, message: 'Workspace not found' },
        { status: 404 }
      );
    }

    await setWorkspaceCookie(workspace as any);

    return NextResponse.json({
      success: true,
      workspace,
      source: 'database',
    });
  } catch (error: any) {
    console.error('Error setting active workspace:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to set workspace' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    await deleteWorkspaceCookie();

    return NextResponse.json({
      success: true,
      message: 'Workspace cookie deleted',
    });
  } catch (error: any) {
    console.error('Error deleting workspace cookie:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete workspace' },
      { status: 500 }
    );
  }
}