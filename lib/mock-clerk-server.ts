export async function auth() {
  return {
    userId: 'mock-user-id',
  };
}

export async function currentUser() {
  return {
    id: 'mock-user-id',
    firstName: 'Sarvagya',
    lastName: 'Singh',
    emailAddresses: [{ emailAddress: 'a@a.a' }],
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80',
  };
}

export type WebhookEvent = any;
export type ClerkMiddleware = any;
export function clerkMiddleware() {
  return () => {};
}
export function createRouteMatcher() {
  return () => {};
}
