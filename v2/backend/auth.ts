import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import * as crypto from 'crypto';
import { db, DbUser } from './db';
import { createClerkClient, verifyToken } from '@clerk/backend';

const JWT_SECRET = process.env.JWT_SECRET || 'blue-ocean-v2-super-secret-key-change-in-prod';

// Lazy initialize Clerk Client if secret key is provided
let clerkClient: ReturnType<typeof createClerkClient> | null = null;
function getClerkClient() {
  if (!clerkClient && process.env.CLERK_SECRET_KEY) {
    try {
      clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
      console.log('✅ Clerk Client successfully initialized on backend lazily.');
    } catch (error) {
      console.error('⚠️ Failed to lazily initialize Clerk client on backend:', error);
    }
  }
  return clerkClient;
}

// Extend Request interface to support user & org in Express
export interface AuthenticatedRequest extends Request {
  user?: DbUser;
  organizationId?: string;
  workspaceId?: string;
}

// ==========================================
// Native Crypto Passwords & Token Helpers
// ==========================================

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  const testHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return testHash === hash;
}

export function generateToken(user: DbUser): string {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function decodeToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// ==========================================
// Express Auth Middlewares (Dual-Mode: Local JWT & Clerk)
// ==========================================

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    let token = req.cookies?.token;

    // Support standard Authorization Header (Bearer token)
    if (!token && req.headers.authorization) {
      const parts = req.headers.authorization.split(' ');
      if (parts.length === 2 && parts[0] === 'Bearer') {
        token = parts[1];
      }
    }

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // --- MODE 1: Try Local Custom JWT Verification First ---
    const decoded = decodeToken(token);
    if (decoded && decoded.userId) {
      const user = await db.getUser(decoded.userId);
      if (user) {
        req.user = user;
        req.organizationId = user.activeOrganizationId;

        if (user.activeOrganizationId) {
          const workspace = await db.getWorkspaceByOrganization(user.activeOrganizationId);
          if (workspace) {
            req.workspaceId = workspace.id;
          }
        }
        return next();
      }
    }

    // --- MODE 2: Fall back to Clerk JWT Verification if Clerk secret is configured ---
    const clerkSecretKey = process.env.CLERK_SECRET_KEY;
    if (clerkSecretKey) {
      try {
        const payload = await verifyToken(token, {
          secretKey: clerkSecretKey,
        });

        if (payload && payload.sub) {
          const clerkUserId = payload.sub;

          // Check if this user exists in our local database (using clerkId as local user ID)
          let user = await db.getUser(clerkUserId);
          
          if (!user) {
            // User does not exist yet. Pull full profile details from Clerk API to do a seamless, real-time onboarding!
            console.log(`📡 Fetching new Clerk user profile from Clerk API: ${clerkUserId}`);
            const activeClerkClient = getClerkClient();
            if (activeClerkClient) {
              const clerkUser = await activeClerkClient.users.getUser(clerkUserId);
              const email = clerkUser.emailAddresses[0]?.emailAddress || `${clerkUserId}@clerk.local`;
              const name = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'Clerk User';
              
              // Create a default organization for this new user
              const orgId = crypto.randomUUID();
              const orgName = `${clerkUser.firstName || 'My'}'s Org`;
              const slug = `${orgName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${clerkUserId.slice(-4)}`;
              await db.saveOrganization({
                id: orgId,
                name: orgName,
                slug,
                plan: 'STARTER',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              });

              user = {
                id: clerkUserId, // Store Clerk sub directly as user ID for exact matching
                email,
                name,
                passwordHash: '', // No local password needed since authenticated via Clerk
                role: 'MEMBER',
                activeOrganizationId: orgId,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };

              await db.saveUser(user);
              console.log(`✅ Onboarded new Clerk user in local JSON database: ${email}`);
            } else {
              throw new Error('Clerk client not initialized but verifyToken succeeded');
            }
          }

          // Attach authenticated user details to request object
          req.user = user;
          req.organizationId = user.activeOrganizationId;

          if (user.activeOrganizationId) {
            const workspace = await db.getWorkspaceByOrganization(user.activeOrganizationId);
            if (workspace) {
              req.workspaceId = workspace.id;
            }
          }
          return next();
        }
      } catch (clerkError) {
        console.warn('⚠️ Clerk authentication token validation failed:', clerkError);
      }
    }

    // If both verification paths fail, return unauthorized
    return res.status(401).json({ error: 'Invalid or expired session token' });
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Internal security authentication error' });
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Administrator permissions required' });
  }
  next();
}
