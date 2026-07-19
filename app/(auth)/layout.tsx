import { FirebaseAuthProvider } from '@/components/auth/firebase-auth-provider';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FirebaseAuthProvider>
      <div className="min-h-screen bg-ink-50">{children}</div>
    </FirebaseAuthProvider>
  );
}
