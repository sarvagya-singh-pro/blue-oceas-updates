'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FishSymbol } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Mock API call
    await new Promise((r) => setTimeout(r, 1000));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-50 p-8">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 mb-10 justify-center">
          <div className="w-8 h-8 bg-periwinkle rounded-card flex items-center justify-center">
            <FishSymbol className="w-4 h-4 text-white" />
          </div>
          <span className="font-sans font-semibold text-lg text-ink-800">Blue Ocean</span>
        </Link>

        {!submitted ? (
          <>
            <h1 className="font-sans text-xl font-semibold text-ink-900 mb-2 text-center">Reset your password</h1>
            <p className="text-sm text-ink-500 text-center mb-8">
              Enter your email and we'll send you a reset link.
            </p>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@company.com"
                  required
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <div className="w-12 h-12 bg-ocean-teal/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-ocean-teal" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-sans text-lg font-semibold text-ink-900 mb-2">Check your inbox</h2>
            <p className="text-sm text-ink-500 mb-6">
              We've sent a password reset link to {email}
            </p>
          </div>
        )}

        <p className="text-center text-sm text-ink-500 mt-6">
          <Link href="/login" className="text-periwinkle font-medium hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
