import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Public routes that don't require authentication
const isPublicRoute = createRouteMatcher([
  '/',
  '/login',
  '/signup',
  '/register', 
  '/forgot-password',
  '/faq',
  '/pricing',
  '/page', // Marketing page
  '/api/auth(.*)',
  '/api/webhooks(.*)',
])

// Protect all routes under these paths
const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/competitors(.*)',
  '/market-intelligence(.*)',
  '/trend-explorer(.*)',
  '/opportunity-discovery(.*)',
  '/threat-center(.*)',
  '/customer-intelligence(.*)',
  '/funding-intelligence(.*)',
  '/ai-copilot(.*)',
  '/strategy-simulator(.*)',
  '/executive-briefings(.*)',
  '/reports(.*)',
  '/company-workspace(.*)',
  '/search(.*)',
  '/notifications(.*)',
  '/settings(.*)',
  '/system-dashboard(.*)',
])

export default clerkMiddleware((auth, req) => {
  // Allow access to public routes without authentication
  if (isPublicRoute(req)) {
    return
  }
  
  // Protect specified routes
  if (isProtectedRoute(req)) {
    auth.protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
