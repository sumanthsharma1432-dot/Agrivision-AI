import { useState } from 'react';
import { Sprout, User as UserIcon, Mail, Lock, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { authService, AuthError } from '@/services/authService';

type Mode = 'login' | 'signup';

export function WelcomeScreen() {
  const { navigate, setUser, refreshFields, refreshScans, authError, setAuthError } = useApp();
  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const error = authError ?? localError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setAuthError(null);

    if (mode === 'signup' && fullName.trim().length < 2) {
      setLocalError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const user =
        mode === 'signup'
          ? await authService.signUp(email, password, fullName)
          : await authService.signIn(email, password);

      setUser(user);
      await Promise.all([refreshFields(), refreshScans()]);
      navigate('home');
    } catch (err) {
      if (err instanceof AuthError) {
        setLocalError(err.message);
      } else {
        setLocalError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-container flex flex-col">
      {/* Hero section */}
      <div className="relative h-[38vh] min-h-[260px] bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 right-8 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full bg-primary-400/30 blur-3xl" />
        </div>
        <div className="relative h-full flex flex-col items-center justify-center px-6 text-center">
          <div className="w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/20">
            <Sprout className="w-10 h-10 text-white" strokeWidth={2} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">AgriVision AI</h1>
          <p className="text-primary-100 text-sm leading-relaxed max-w-xs">
            Scan your crops, detect diseases early, and get expert treatment guidance.
          </p>
        </div>
      </div>

      {/* Login/Signup form */}
      <div className="flex-1 px-6 pt-8 pb-8 -mt-6 bg-neutral-50 rounded-t-3xl">
        {/* Mode toggle */}
        <div className="flex bg-neutral-100 rounded-2xl p-1 mb-6">
          <button
            onClick={() => { setMode('login'); setLocalError(''); }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              mode === 'login' ? 'bg-white text-primary-700 shadow-sm' : 'text-neutral-500'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setMode('signup'); setLocalError(''); }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              mode === 'signup' ? 'bg-white text-primary-700 shadow-sm' : 'text-neutral-500'
            }`}
          >
            Create Account
          </button>
        </div>

        <h2 className="text-xl font-bold text-neutral-900 mb-1">
          {mode === 'login' ? 'Welcome Back' : 'Get Started'}
        </h2>
        <p className="text-sm text-neutral-500 mb-6">
          {mode === 'login'
            ? 'Enter your email and password to sign in'
            : 'Enter your name, email and a password to register'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className="input-field pl-12"
                  autoComplete="name"
                />
              </div>
            </div>
          )}

          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field pl-12"
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="input-field pl-12"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-sm text-danger-600 bg-danger-50 px-4 py-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Please wait...
              </>
            ) : (
              <>
                {mode === 'login' ? 'Sign In' : 'Create Account'}
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-neutral-400 mt-6">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
