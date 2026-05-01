'use client';

import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  return (
    <div
      className="hero-gradient min-h-screen flex flex-col items-center justify-center px-4"
      onClick={() => router.push('/dashboard')}
    >
      <div className="text-center" onClick={e => e.stopPropagation()}>
        {/* Monogram */}
        <div className="w-20 h-20 rounded-2xl bg-[#6A2B7E] flex items-center justify-center mx-auto mb-6 shadow-xl">
          <span className="text-white text-4xl font-bold">M</span>
        </div>

        <h1 className="text-white text-3xl font-bold tracking-tight mb-2">Match</h1>
        <p className="text-white/70 text-base mb-10">The right LP, the right fund, the right time.</p>

        {/* Sign-in card */}
        <div className="bg-white rounded-2xl p-8 shadow-2xl w-full max-w-sm">
          <p className="text-[#3A3A3A] text-sm font-medium mb-6 text-center">Sign in to continue</p>

          <button
            onClick={() => router.push('/dashboard')}
            className="w-full flex items-center justify-center gap-3 bg-white border border-[#E5E5E5] rounded-lg px-4 py-3 text-sm font-medium text-[#3A3A3A] hover:bg-[#FAFAF9] transition-colors shadow-sm"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="text-xs text-[#9B9B9B] text-center mt-4">
            iConnections employees only · SSO via Google Workspace
          </p>
        </div>

        <p className="text-white/40 text-xs mt-6">Click anywhere to sign in as Phoebe Willoughby (demo)</p>
      </div>
    </div>
  );
}
