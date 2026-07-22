import { SignUp } from '@clerk/nextjs';
import Link from 'next/link';
import { Target, FishSymbol } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex bg-paper">
      {/* Left panel - Sign up form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <Link href="/" className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-periwinkle rounded-card flex items-center justify-center">
                <FishSymbol className="w-4 h-4 text-white" />
              </div>
              <span className="font-sans font-semibold text-lg text-ink-800">Blue Ocean</span>
            </Link>
            <h1 className="font-sans text-2xl font-semibold text-ink-900 mb-2">Create Your Account</h1>
            <p className="text-sm text-ink-500">Start building your strategic intelligence workspace</p>
          </div>

          <SignUp 
            routing="path"
            path="/signup"
            forceRedirectUrl="/register"
            appearance={{
              elements: {
                rootBox: "w-full",
                cardBox: "w-full shadow-none p-0 bg-transparent",
                card: "bg-transparent shadow-none w-full p-0 gap-5",
                header: "hidden", // We provide our own header above
                formButtonPrimary: "bg-periwinkle hover:bg-periwinkle/90 text-white rounded-card h-10 w-full font-medium shadow-none transition-all",
                formFieldInput: "flex h-10 w-full rounded-card border border-ink-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-ink-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-periwinkle focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-sans text-ink-900",
                formFieldLabel: "block text-sm font-medium text-ink-700 mb-1.5",
                dividerLine: "bg-ink-200",
                dividerText: "text-ink-400 text-sm",
                socialButtonsBlockButton: "bg-white border border-ink-200 rounded-card h-10 w-full text-ink-800 font-medium hover:bg-ink-50 shadow-none transition-colors",
                socialButtonsBlockButtonText: "font-sans text-sm",
                footerAction: "hidden" // We provide our own footer below if needed
              }
            }}
          />

          <p className="text-center text-sm text-ink-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-periwinkle font-medium hover:underline">
              Sign in
            </Link>
          </p>
          
          <div className="mt-6 p-4 bg-periwinkle/5 border border-periwinkle/20 rounded-card">
            <h3 className="font-medium text-ink-900 mb-2">What happens next?</h3>
            <div className="space-y-2 text-xs text-ink-600">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-periwinkle rounded-full mt-1.5 flex-shrink-0" />
                <span>Create your account (30 seconds)</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-periwinkle rounded-full mt-1.5 flex-shrink-0" />
                <span>Set up your company profile (5 minutes)</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-periwinkle rounded-full mt-1.5 flex-shrink-0" />
                <span>AI agents start monitoring your market</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel - Feature preview */}
      <div className="hidden lg:flex w-1/2 bg-ink-900 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 depth-lines opacity-20" />
        <div className="relative z-10 text-center px-12 max-w-lg">
          <div className="w-16 h-16 bg-periwinkle/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Target className="w-8 h-8 text-periwinkle" />
          </div>
          <h2 className="font-sans text-2xl font-semibold text-white mb-4">
            Get Ahead of the Competition
          </h2>
          <p className="text-ink-300 text-lg mb-6">
            Join thousands of companies using AI-powered competitive intelligence to stay ahead of market trends and identify opportunities before they go mainstream.
          </p>
          <div className="space-y-3 text-left text-sm text-ink-300">
            <div className="flex items-start">
              <div className="w-2 h-2 bg-periwinkle rounded-full mt-1.5 mr-3 flex-shrink-0" />
              <span>Real-time competitor monitoring across 1000+ data sources</span>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-periwinkle rounded-full mt-1.5 mr-3 flex-shrink-0" />
              <span>AI-powered completion detection and opportunity alerts</span>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-periwinkle rounded-full mt-1.5 mr-3 flex-shrink-0" />
              <span>Strategic intelligence reports tailored to your industry</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}