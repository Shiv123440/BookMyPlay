'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [role, setRole] = useState<'PLAYER' | 'OWNER' | 'COACH'>('PLAYER');

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [primarySport, setPrimarySport] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillQuickCreds = (demoPhone: string, demoPass: string) => {
    setMode('LOGIN');
    setPhone(demoPhone);
    setPassword(demoPass);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === 'REGISTER' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'REGISTER'
          ? { phone, password, role, fullName, primarySport }
          : { phone, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Authentication failed. Please check your credentials.');
        setLoading(false);
        return;
      }

      // Redirect based on role
      const userRole = data.user.role;
      if (userRole === 'OWNER') {
        router.push('/owner');
      } else if (userRole === 'COACH') {
        router.push('/coach');
      } else {
        router.push('/player');
      }
      router.refresh();
    } catch {
      setError('A network error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[90vh] flex-col justify-center px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-sm">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white font-black text-2xl shadow-sm mb-3">
            B
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">BookMyPlay</h1>
          <p className="text-xs text-slate-500 font-medium mt-1">Play. Connect. Learn. Earn.</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 mb-5">
            <button
              type="button"
              onClick={() => { setMode('LOGIN'); setError(null); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all min-h-[44px] ${
                mode === 'LOGIN' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => { setMode('REGISTER'); setError(null); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all min-h-[44px] ${
                mode === 'REGISTER' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* If Register: Role Selection */}
            {mode === 'REGISTER' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Select Your Role
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRole('PLAYER')}
                    className={`p-2 rounded-lg border text-center transition-all min-h-[48px] flex flex-col items-center justify-center ${
                      role === 'PLAYER'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs">Player</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('OWNER')}
                    className={`p-2 rounded-lg border text-center transition-all min-h-[48px] flex flex-col items-center justify-center ${
                      role === 'OWNER'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs">Turf Owner</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('COACH')}
                    className={`p-2 rounded-lg border text-center transition-all min-h-[48px] flex flex-col items-center justify-center ${
                      role === 'COACH'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs">Coach</span>
                  </button>
                </div>
              </div>
            )}

            {/* If Register: Full Name */}
            {mode === 'REGISTER' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aman Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 min-h-[44px]"
                />
              </div>
            )}

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number (10 Digits)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-500">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-lg border border-slate-200 pl-11 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 min-h-[44px] tabular-nums"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password (min 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 min-h-[44px]"
              />
            </div>

            {/* If Register & Coach: Primary Sport */}
            {mode === 'REGISTER' && role === 'COACH' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Primary Sport (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Badminton, Football, Cricket"
                  value={primarySport}
                  onChange={(e) => setPrimarySport(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 min-h-[44px]"
                />
              </div>
            )}

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-all min-h-[44px] flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <span>Processing...</span>
              ) : mode === 'REGISTER' ? (
                <span>Complete Registration</span>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Demonstration Quick Fill Accounts */}
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider text-center mb-2">
              Demonstration Quick Login
            </p>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => fillQuickCreds('9876500001', 'Password123!')}
                className="w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 flex items-center justify-between min-h-[40px]"
              >
                <span><strong>Owner:</strong> Vikram Singh (Skyline Arena)</span>
                <span className="text-[10px] text-emerald-700 font-semibold">Auto Fill</span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickCreds('9876500002', 'Password123!')}
                className="w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 flex items-center justify-between min-h-[40px]"
              >
                <span><strong>Player:</strong> Rahul Sharma</span>
                <span className="text-[10px] text-emerald-700 font-semibold">Auto Fill</span>
              </button>
              <button
                type="button"
                onClick={() => fillQuickCreds('9876500003', 'Password123!')}
                className="w-full text-left px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 flex items-center justify-between min-h-[40px]"
              >
                <span><strong>Coach:</strong> Coach Rajesh Nair</span>
                <span className="text-[10px] text-emerald-700 font-semibold">Auto Fill</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
