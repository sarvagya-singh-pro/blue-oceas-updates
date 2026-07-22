import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';
import { Search, FishSymbol } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex bg-paper">
      {/* Left panel - Login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <Link href="/" className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-periwinkle rounded-card flex items-center justify-center">
                <FishSymbol className="w-4 h-4 text-white" />
              </div>
              <span className="font-sans font-semibold text-lg text-ink-800">Blue Ocean</span>
            </Link>
            <h1 className="font-sans text-2xl font-semibold text-ink-900 mb-2">Welcome back</h1>
            <p className="text-sm text-ink-500">Sign in to your strategic intelligence workspace</p>
          </div>

          <SignIn 
            routing="hash" 
            forceRedirectUrl="/dashboard"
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
            Don't have an account?{' '}
            <Link href="/signup" className="text-periwinkle font-medium hover:underline">
              Sign up and get started
            </Link>
          </p>
          
          <div className="mt-8 p-4 bg-periwinkle/5 border border-periwinkle/20 rounded-card">
            <p className="text-xs text-ink-600 text-center">
              New users: Create your account first, then you'll be guided through setting up 
              your company profile with AI-powered competitive intelligence.
            </p>
          </div>
        </div>
      </div>

      {/* Right panel - Depth lines + stats */}
      <div className="hidden lg:flex w-1/2 bg-ink-900 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 depth-lines opacity-20" />
        <div className="relative z-10 text-center px-12">
          <div className="font-mono text-4xl font-semibold text-ink-100 mb-2">40,218</div>
          <div className="text-sm text-ink-400 font-mono uppercase tracking-wider">Companies tracked this week</div>
          <div className="mt-8 flex items-center justify-center gap-2 text-ink-500 text-sm">
            <Search className="w-4 h-4" />
            <span>Real-time competitive intelligence</span>
          </div>
        </div>
      </div>
    </div>
  );
}