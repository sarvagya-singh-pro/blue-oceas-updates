'use client';

import { useEffect } from 'react';
import { useUser, useOrganization } from '@clerk/nextjs';
import { useAuthStore } from '@/stores/use-auth-store';

export function ClerkAuthSync() {
  const { isLoaded: userLoaded, user, isSignedIn } = useUser();
  const { isLoaded: orgLoaded, organization } = useOrganization();
  
  const setUser = useAuthStore((s) => s.setUser);
  const setOrganization = useAuthStore((s) => s.setOrganization);
  const setSessionStatus = useAuthStore((s) => s.setSessionStatus);

  useEffect(() => {
    if (!userLoaded || !orgLoaded) {
      setSessionStatus('loading');
      return;
    }

    if (!isSignedIn) {
      setSessionStatus('unauthenticated');
      setUser(null);
      setOrganization(null);
      return;
    }

    setSessionStatus('authenticated');
    
    setUser({
      id: user.id,
      email: user.primaryEmailAddress?.emailAddress || '',
      name: user.fullName || 'User',
      avatar: user.imageUrl,
      role: 'admin', // Derived from DB or Clerk roles in production
    });

    if (organization) {
      setOrganization({
        id: organization.id,
        name: organization.name,
        slug: organization.slug || organization.id,
        plan: 'starter', // Derived from metadata
      });
    } else {
      setOrganization(null);
    }
  }, [userLoaded, orgLoaded, isSignedIn, user, organization, setUser, setOrganization, setSessionStatus]);

  return null;
}
