import React from 'react';

export function ClerkProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useUser() {
  return {
    isLoaded: true,
    isSignedIn: true,
    user: {
      id: 'mock-user-id',
      firstName: 'Sarvagya',
      lastName: 'Singh',
      fullName: 'Sarvagya Singh',
      username: 'sarvagya',
      emailAddresses: [{ emailAddress: 'a@a.a' }],
      primaryEmailAddress: { emailAddress: 'a@a.a' },
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80',
    },
  };
}

export function useAuth() {
  return {
    isLoaded: true,
    isSignedIn: true,
    userId: 'mock-user-id',
  };
}

export function useOrganization() {
  return {
    isLoaded: true,
    organization: {
      id: 'mock-org-id',
      name: 'SUS LABS',
      slug: 'sus-labs',
    },
  };
}

export function useClerk() {
  return {
    signOut: () => {
      console.log('Signing out...');
      window.location.href = '/login';
    },
  };
}

export function UserButton() {
  return (
    <div className="flex items-center gap-2 cursor-pointer">
      <img
        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
        alt="User"
        className="w-8 h-8 rounded-full border border-ink-300"
      />
      <span className="text-xs font-semibold text-ink-700">Sarvagya</span>
    </div>
  );
}

export function SignIn(props: any) {
  return (
    <div className="p-6 text-center bg-paper border border-ink-200 rounded-card max-w-sm mx-auto">
      <h2 className="text-xl font-bold mb-2 text-ink-900">Sign In</h2>
      <p className="text-sm text-ink-500 mb-4">Click below to access your mock account.</p>
      <a href="/dashboard" className="btn-primary w-full bg-blue-600 block py-2 text-sm text-center">
        Enter Dashboard (Bypass Auth)
      </a>
    </div>
  );
}

export function SignUp(props: any) {
  return <SignIn {...props} />;
}

export function SignedIn({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function SignedOut({ children }: { children: React.ReactNode }) {
  return null;
}
