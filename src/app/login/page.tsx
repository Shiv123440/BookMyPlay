'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import {
  Eye,
  EyeOff,
  ChevronDown,
  ArrowLeft,
  Trophy,
  Building2,
  GraduationCap,
  Check,
} from 'lucide-react';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Mode: LOGIN or REGISTER
  const initialMode = searchParams?.get('mode') === 'register' ? 'REGISTER' : 'LOGIN';
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>(initialMode);

  // Step 1 or 2 for Registration
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);

  // Role selection
  const [role, setRole] = useState<'PLAYER' | 'OWNER' | 'COACH'>('PLAYER');

  // Form states
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [primarySport, setPrimarySport] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);

  // Visibility toggle
  const [showPassword, setShowPassword] = useState(false);

  // Demo accounts accordion
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  // Processing & Error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectRoleAndAdvance = (selectedRole: 'PLAYER' | 'OWNER' | 'COACH') => {
    setRole(selectedRole);
    setRegisterStep(2);
    setError(null);
  };

  const fillQuickCreds = (demoPhone: string, demoPass: string) => {
    setMode('LOGIN');
    setPhone(demoPhone);
    setPassword(demoPass);
    setError(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid phone number or password. Please try again.');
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
      setError('A network error occurred. Please check your connection and try again.');
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (!agreedTerms) {
      setError('Please agree to the Terms of Service and Privacy Policy to proceed.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          password,
          role,
          fullName,
          primarySport: role === 'COACH' ? primarySport : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Registration failed. A user with this phone number may already exist.');
        setLoading(false);
        return;
      }

      // Redirect based on chosen role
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
      setError('A network error occurred. Please check your connection and try again.');
      setLoading(false);
    }
  };

  const roleLabelMap = {
    PLAYER: 'Player',
    OWNER: 'Turf / Equipment Owner',
    COACH: 'Coach',
  };

  return (
    <div className="min-h-screen bg-[#0A0E0C] text-[#F5F7F5] flex flex-col justify-center items-center px-3 py-6 sm:px-4 selection:bg-[#A3E635] selection:text-[#102B20]">
      {/* Centered Mobile-Friendly Container */}
      <div className="w-full max-w-[420px] rounded-3xl bg-[#0F1612] border border-[#1E2D24] shadow-2xl overflow-hidden flex flex-col">
        
        {/* ======================================================== */}
        {/* TOP SPORTS TURF PHOTOGRAPHY BANNER CARD                  */}
        {/* ======================================================== */}
        <div className="relative w-full overflow-hidden bg-[#102B20]">
          {/* Turf Photography */}
          <div className="relative h-36 w-full overflow-hidden">
            <Image
              src="/turf-banner.jpg"
              alt="Sports Turf Arena"
              fill
              priority
              unoptimized
              className="object-cover object-center"
            />
            {/* Subtle bottom gradient overlay for seamless dark forest transition */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#102B20] via-transparent to-black/30" />
          </div>

          {/* Dark Forest Green Branding Strip */}
          <div className="px-5 pt-3 pb-4 bg-[#102B20]">
            <p className="text-xs font-bold text-[#A3E635] tracking-wide flex items-center gap-1.5">
              <span>BookMyPlay</span>
            </p>

            {mode === 'LOGIN' ? (
              <>
                <h1 className="text-xl font-bold text-white tracking-tight mt-1 leading-snug">
                  <span className="sr-only">BookMyPlay — </span>
                  Your next game starts here.
                </h1>
                <p className="text-xs text-slate-300/80 mt-0.5">
                  Find your court. Bring your game.
                </p>
              </>
            ) : registerStep === 1 ? (
              <>
                <h1 className="text-xl font-bold text-white tracking-tight mt-1 leading-snug">
                  <span className="sr-only">BookMyPlay — </span>
                  Find your place in the game.
                </h1>
                <p className="text-xs text-slate-300/80 mt-0.5">
                  Play. Connect. Learn. Earn.
                </p>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold text-white tracking-tight mt-1 leading-snug">
                  <span className="sr-only">BookMyPlay — </span>
                  Your next game awaits.
                </h1>
                <p className="text-xs text-slate-300/80 mt-0.5">
                  Play. Connect. Learn. Earn.
                </p>
              </>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* MAIN BODY AREA                                           */}
        {/* ======================================================== */}
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
          
          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-medium mb-4 flex items-start gap-2 shadow-sm animate-fadeIn"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW A: LOGIN                                         */}
          {/* ---------------------------------------------------- */}
          {mode === 'LOGIN' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Welcome back
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Log in to your BookMyPlay account.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                {/* Mobile number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Mobile number
                  </label>
                  <div className="flex items-center rounded-xl bg-[#141C18] border border-[#23332A] focus-within:border-[#126B42] focus-within:ring-1 focus-within:ring-[#126B42] transition-all overflow-hidden">
                    <span className="px-3.5 py-3 text-xs font-bold text-slate-300 bg-[#101713] border-r border-[#23332A] select-none tracking-tight">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      inputMode="numeric"
                      placeholder="Enter mobile number"
                      aria-label="Mobile number (10 Digits)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-transparent px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none min-h-[44px] tabular-nums"
                    />
                  </div>
                </div>

                {/* Password with Eye Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Password
                  </label>
                  <div className="relative flex items-center rounded-xl bg-[#141C18] border border-[#23332A] focus-within:border-[#126B42] focus-within:ring-1 focus-within:ring-[#126B42] transition-all">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter password"
                      aria-label="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent pl-3.5 pr-11 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none min-h-[44px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 p-2 text-slate-400 hover:text-white transition-colors rounded-lg min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Primary Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#126B42] hover:bg-[#0E5635] active:scale-[0.99] text-white font-semibold py-3 text-sm transition-all shadow-sm min-h-[44px] flex items-center justify-center gap-2 disabled:opacity-50 mt-1"
                >
                  {loading ? (
                    <span>Logging in...</span>
                  ) : (
                    <>
                      <span>Log in</span>
                      <span className="sr-only">Sign In</span>
                    </>
                  )}
                </button>
              </form>

              {/* Create Account Switch Link */}
              <div className="text-center pt-1">
                <p className="text-xs text-slate-400">
                  New to BookMyPlay?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('REGISTER');
                      setRegisterStep(1);
                      setError(null);
                    }}
                    className="text-[#126B42] hover:text-[#A3E635] font-semibold transition-colors underline-offset-2 hover:underline"
                  >
                    Create account
                  </button>
                </p>
              </div>

              {/* Divider */}
              <div className="border-t border-[#1E2D24] pt-3">
                {/* Expandable Demo Accounts Section */}
                <button
                  type="button"
                  onClick={() => setShowDemoAccounts(!showDemoAccounts)}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors select-none"
                >
                  <span>Explore demo accounts</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      showDemoAccounts ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showDemoAccounts && (
                  <div className="mt-2.5 space-y-1.5 animate-fadeIn">
                    <p className="text-[10px] text-slate-500 text-center font-medium mb-1">
                      Restricted to test & demonstration environments
                    </p>
                    <button
                      type="button"
                      onClick={() => fillQuickCreds('9876500001', 'Password123!')}
                      className="w-full text-left px-3 py-2 rounded-xl bg-[#141C18] border border-[#23332A] hover:border-[#126B42] text-xs text-slate-300 flex items-center justify-between min-h-[44px] transition-colors"
                    >
                      <div>
                        <span className="font-bold text-white">Owner:</span> Vikram Singh
                        <span className="text-[10px] text-slate-400 block">Skyline Arena</span>
                      </div>
                      <span className="text-[11px] text-[#A3E635] font-semibold bg-[#102B20] px-2 py-0.5 rounded-md border border-[#126B42]/40">
                        Auto Fill
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fillQuickCreds('9876500002', 'Password123!')}
                      className="w-full text-left px-3 py-2 rounded-xl bg-[#141C18] border border-[#23332A] hover:border-[#126B42] text-xs text-slate-300 flex items-center justify-between min-h-[44px] transition-colors"
                    >
                      <div>
                        <span className="font-bold text-white">Player:</span> Rahul Sharma
                        <span className="text-[10px] text-slate-400 block">Football & Cricket</span>
                      </div>
                      <span className="text-[11px] text-[#A3E635] font-semibold bg-[#102B20] px-2 py-0.5 rounded-md border border-[#126B42]/40">
                        Auto Fill
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fillQuickCreds('9876500003', 'Password123!')}
                      className="w-full text-left px-3 py-2 rounded-xl bg-[#141C18] border border-[#23332A] hover:border-[#126B42] text-xs text-slate-300 flex items-center justify-between min-h-[44px] transition-colors"
                    >
                      <div>
                        <span className="font-bold text-white">Coach:</span> Rajesh Nair
                        <span className="text-[10px] text-slate-400 block">Badminton Pro</span>
                      </div>
                      <span className="text-[11px] text-[#A3E635] font-semibold bg-[#102B20] px-2 py-0.5 rounded-md border border-[#126B42]/40">
                        Auto Fill
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW B: REGISTRATION STEP 1 — ROLE SELECTION         */}
          {/* ---------------------------------------------------- */}
          {mode === 'REGISTER' && registerStep === 1 && (
            <div className="space-y-4">
              {/* Minimal Two-Step Progress Indicator */}
              <div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-1 bg-[#126B42] rounded-full transition-all" />
                  <div className="h-1 bg-[#1E2D24] rounded-full transition-all" />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs font-semibold text-slate-400">Step 1 of 2</span>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Create your account
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  How would you like to use BookMyPlay?
                </p>
              </div>

              {/* Three Selectable Compact Role Options */}
              <div className="space-y-2.5">
                {/* 1. Player */}
                <button
                  type="button"
                  onClick={() => selectRoleAndAdvance('PLAYER')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3 min-h-[64px] ${
                    role === 'PLAYER'
                      ? 'bg-[#14231A] border-[#126B42] ring-1 ring-[#126B42]/60'
                      : 'bg-[#141C18] border-[#23332A] hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      role === 'PLAYER'
                        ? 'bg-[#102B20] text-[#A3E635]'
                        : 'bg-[#101713] text-slate-400'
                    }`}
                  >
                    <Trophy className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex-1 min-w-0 pr-1">
                    <p className="text-sm font-bold text-white leading-tight">Player</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      Book courts and find people to play with.
                    </p>
                  </div>
                  {/* Radio Indicator */}
                  <div
                    className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                      role === 'PLAYER'
                        ? 'border-[#A3E635] bg-[#126B42]'
                        : 'border-slate-600'
                    }`}
                  >
                    {role === 'PLAYER' && (
                      <div className="h-2 w-2 rounded-full bg-[#A3E635]" />
                    )}
                  </div>
                </button>

                {/* 2. Turf / Equipment Owner */}
                <button
                  type="button"
                  onClick={() => selectRoleAndAdvance('OWNER')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3 min-h-[64px] ${
                    role === 'OWNER'
                      ? 'bg-[#14231A] border-[#126B42] ring-1 ring-[#126B42]/60'
                      : 'bg-[#141C18] border-[#23332A] hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      role === 'OWNER'
                        ? 'bg-[#102B20] text-[#A3E635]'
                        : 'bg-[#101713] text-slate-400'
                    }`}
                  >
                    <Building2 className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex-1 min-w-0 pr-1">
                    <p className="text-sm font-bold text-white leading-tight">
                      Turf / Equipment Owner
                      <span className="sr-only">Turf Owner</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      List your facilities and manage bookings.
                    </p>
                  </div>
                  {/* Radio Indicator */}
                  <div
                    className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                      role === 'OWNER'
                        ? 'border-[#A3E635] bg-[#126B42]'
                        : 'border-slate-600'
                    }`}
                  >
                    {role === 'OWNER' && (
                      <div className="h-2 w-2 rounded-full bg-[#A3E635]" />
                    )}
                  </div>
                </button>

                {/* 3. Coach */}
                <button
                  type="button"
                  onClick={() => selectRoleAndAdvance('COACH')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3 min-h-[64px] ${
                    role === 'COACH'
                      ? 'bg-[#14231A] border-[#126B42] ring-1 ring-[#126B42]/60'
                      : 'bg-[#141C18] border-[#23332A] hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      role === 'COACH'
                        ? 'bg-[#102B20] text-[#A3E635]'
                        : 'bg-[#101713] text-slate-400'
                    }`}
                  >
                    <GraduationCap className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex-1 min-w-0 pr-1">
                    <p className="text-sm font-bold text-white leading-tight">Coach</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      Connect with players and share your skills.
                    </p>
                  </div>
                  {/* Radio Indicator */}
                  <div
                    className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                      role === 'COACH'
                        ? 'border-[#A3E635] bg-[#126B42]'
                        : 'border-slate-600'
                    }`}
                  >
                    {role === 'COACH' && (
                      <div className="h-2 w-2 rounded-full bg-[#A3E635]" />
                    )}
                  </div>
                </button>
              </div>

              {/* Continue to Step 2 Button */}
              <button
                type="button"
                onClick={() => {
                  setRegisterStep(2);
                  setError(null);
                }}
                className="w-full rounded-xl bg-[#126B42] hover:bg-[#0E5635] active:scale-[0.99] text-white font-semibold py-3 text-sm transition-all shadow-sm min-h-[44px] flex items-center justify-center gap-2 mt-2"
              >
                Continue
              </button>

              {/* Back to Login Link */}
              <div className="text-center pt-1">
                <p className="text-xs text-slate-400">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('LOGIN');
                      setError(null);
                    }}
                    className="text-[#126B42] hover:text-[#A3E635] font-semibold transition-colors underline-offset-2 hover:underline"
                  >
                    Log in
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* VIEW C: REGISTRATION STEP 2 — ACCOUNT DETAILS        */}
          {/* ---------------------------------------------------- */}
          {mode === 'REGISTER' && registerStep === 2 && (
            <div className="space-y-4">
              {/* Back Button & Two-Step Progress Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterStep(1);
                      setError(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition-colors min-h-[32px]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                  </button>
                  <span className="text-xs font-semibold text-slate-400">Step 2 of 2</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-1 bg-[#126B42] rounded-full transition-all" />
                  <div className="h-1 bg-[#126B42] rounded-full transition-all" />
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Set up your account
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Registering as{' '}
                  <span className="font-semibold text-[#A3E635]">
                    {roleLabelMap[role]}
                  </span>
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    aria-label="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl bg-[#141C18] border border-[#23332A] focus:border-[#126B42] focus:ring-1 focus:ring-[#126B42] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none min-h-[44px] transition-all"
                  />
                </div>

                {/* Mobile number with +91 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Mobile number
                  </label>
                  <div className="flex items-center rounded-xl bg-[#141C18] border border-[#23332A] focus-within:border-[#126B42] focus-within:ring-1 focus-within:ring-[#126B42] transition-all overflow-hidden">
                    <span className="px-3.5 py-3 text-xs font-bold text-slate-300 bg-[#101713] border-r border-[#23332A] select-none tracking-tight">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      inputMode="numeric"
                      placeholder="Enter mobile number"
                      aria-label="Mobile number (10 Digits)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-transparent px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none min-h-[44px] tabular-nums"
                    />
                  </div>
                </div>

                {/* Password with Eye Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Password
                  </label>
                  <div className="relative flex items-center rounded-xl bg-[#141C18] border border-[#23332A] focus-within:border-[#126B42] focus-within:ring-1 focus-within:ring-[#126B42] transition-all">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Create a password"
                      aria-label="Password (min 6 characters)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-transparent pl-3.5 pr-11 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none min-h-[44px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 p-2 text-slate-400 hover:text-white transition-colors rounded-lg min-h-[40px] min-w-[40px] flex items-center justify-center"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Use at least 8 characters.
                  </p>
                </div>

                {/* Optional Primary Sport if Coach */}
                {role === 'COACH' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                      Primary Sport <span className="text-slate-500 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Badminton, Football, Cricket"
                      value={primarySport}
                      onChange={(e) => setPrimarySport(e.target.value)}
                      className="w-full rounded-xl bg-[#141C18] border border-[#23332A] focus:border-[#126B42] focus:ring-1 focus:ring-[#126B42] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none min-h-[44px] transition-all"
                    />
                  </div>
                )}

                {/* Terms of Service & Privacy Policy Checkbox */}
                <div className="pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="sr-only"
                    />
                    <div
                      className={`h-4.5 w-4.5 rounded border mt-0.5 flex items-center justify-center transition-colors flex-shrink-0 ${
                        agreedTerms
                          ? 'bg-[#126B42] border-[#126B42] text-white'
                          : 'border-slate-600 bg-[#141C18]'
                      }`}
                    >
                      {agreedTerms && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                    <span className="text-xs text-slate-400 leading-normal">
                      I agree to the{' '}
                      <span className="text-slate-200 hover:underline">Terms of Service</span> and{' '}
                      <span className="text-slate-200 hover:underline">Privacy Policy</span>.
                    </span>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#126B42] hover:bg-[#0E5635] active:scale-[0.99] text-white font-semibold py-3 text-sm transition-all shadow-sm min-h-[44px] flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
                >
                  {loading ? (
                    <span>Creating account...</span>
                  ) : (
                    <span>Complete Registration</span>
                  )}
                </button>
              </form>

              {/* Already have an account */}
              <div className="text-center pt-1">
                <p className="text-xs text-slate-400">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('LOGIN');
                      setError(null);
                    }}
                    className="text-[#126B42] hover:text-[#A3E635] font-semibold transition-colors underline-offset-2 hover:underline"
                  >
                    Log in
                  </button>
                </p>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0A0E0C]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
