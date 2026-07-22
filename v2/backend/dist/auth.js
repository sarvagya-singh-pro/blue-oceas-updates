"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.verifyPassword = verifyPassword;
exports.generateToken = generateToken;
exports.decodeToken = decodeToken;
exports.requireAuth = requireAuth;
exports.requireAdmin = requireAdmin;
const jwt = __importStar(require("jsonwebtoken"));
const crypto = __importStar(require("crypto"));
const db_1 = require("./db");
const backend_1 = require("@clerk/backend");
const JWT_SECRET = process.env.JWT_SECRET || 'blue-ocean-v2-super-secret-key-change-in-prod';
// Lazy initialize Clerk Client if secret key is provided
let clerkClient = null;
function getClerkClient() {
    if (!clerkClient && process.env.CLERK_SECRET_KEY) {
        try {
            clerkClient = (0, backend_1.createClerkClient)({ secretKey: process.env.CLERK_SECRET_KEY });
            console.log('✅ Clerk Client successfully initialized on backend lazily.');
        }
        catch (error) {
            console.error('⚠️ Failed to lazily initialize Clerk client on backend:', error);
        }
    }
    return clerkClient;
}
// ==========================================
// Native Crypto Passwords & Token Helpers
// ==========================================
function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
    const parts = stored.split(':');
    if (parts.length !== 2)
        return false;
    const [salt, hash] = parts;
    const testHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
    return testHash === hash;
}
function generateToken(user) {
    return jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}
function decodeToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    }
    catch {
        return null;
    }
}
// ==========================================
// Express Auth Middlewares (Dual-Mode: Local JWT & Clerk)
// ==========================================
async function requireAuth(req, res, next) {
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
            const user = await db_1.db.getUser(decoded.userId);
            if (user) {
                req.user = user;
                req.organizationId = user.activeOrganizationId;
                if (user.activeOrganizationId) {
                    const workspace = await db_1.db.getWorkspaceByOrganization(user.activeOrganizationId);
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
                const payload = await (0, backend_1.verifyToken)(token, {
                    secretKey: clerkSecretKey,
                });
                if (payload && payload.sub) {
                    const clerkUserId = payload.sub;
                    // Check if this user exists in our local database (using clerkId as local user ID)
                    let user = await db_1.db.getUser(clerkUserId);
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
                            await db_1.db.saveOrganization({
                                id: orgId,
                                name: orgName,
                                slug: orgName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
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
                            await db_1.db.saveUser(user);
                            console.log(`✅ Onboarded new Clerk user in local JSON database: ${email}`);
                        }
                        else {
                            throw new Error('Clerk client not initialized but verifyToken succeeded');
                        }
                    }
                    // Attach authenticated user details to request object
                    req.user = user;
                    req.organizationId = user.activeOrganizationId;
                    if (user.activeOrganizationId) {
                        const workspace = await db_1.db.getWorkspaceByOrganization(user.activeOrganizationId);
                        if (workspace) {
                            req.workspaceId = workspace.id;
                        }
                    }
                    return next();
                }
            }
            catch (clerkError) {
                console.warn('⚠️ Clerk authentication token validation failed:', clerkError);
            }
        }
        // If both verification paths fail, return unauthorized
        return res.status(401).json({ error: 'Invalid or expired session token' });
    }
    catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({ error: 'Internal security authentication error' });
    }
}
function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Administrator permissions required' });
    }
    next();
}
