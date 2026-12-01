'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import AuthShell from '@/components/AuthShell';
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

  // Demo accounts accordion (collapsed by default)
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

      // Redirect based on role using full navigation so the new HttpOnly cookie is immediately sent
      const userRole = data.user.role;
      const targetPath =
        userRole === 'OWNER' ? '/owner' : userRole === 'COACH' ? '/coach' : '/player';
      window.location.assign(targetPath);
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

      // Redirect based on chosen role using full navigation so the new HttpOnly cookie is immediately sent
      const userRole = data.user.role;
      const targetPath =
        userRole === 'OWNER' ? '/owner' : userRole === 'COACH' ? '/coach' : '/player';
      window.location.assign(targetPath);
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
    <AuthShell
      heroTitle="Your next game awaits."
      heroSubtitle="Play. Connect. Learn. Earn."
    >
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
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-[#F5F8F5] tracking-tight">
              Welcome back
            </h2>
            <p className="text-xs sm:text-[13px] text-[#A9B9AD] mt-1">
              Log in to your BookMyPlay account.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Mobile number */}
            <div>
              <label className="block text-xs font-semibold text-[#F5F8F5] mb-1.5">
                Mobile number
              </label>
              <div className="flex items-center rounded-xl bg-[#1D2B22] border border-[#405047] focus-within:border-[#B6F45C] transition-colors duration-150 overflow-hidden">
                <span className="px-3.5 py-3 text-xs font-bold text-[#F5F8F5] bg-[#16221B] border-r border-[#405047] select-none tracking-tight min-h-[48px] flex items-center">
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
                  className="w-full bg-transparent px-3.5 py-3 text-sm text-[#F5F8F5] placeholder:text-[#A9B9AD]/60 focus:outline-none min-h-[48px] tabular-nums"
                />
              </div>
            </div>

            {/* Password with Eye Toggle */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#F5F8F5]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[#B6F45C] hover:underline font-medium transition-colors duration-150"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative flex items-center rounded-xl bg-[#1D2B22] border border-[#405047] focus-within:border-[#B6F45C] transition-colors duration-150">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  aria-label="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent pl-3.5 pr-12 py-3 text-sm text-[#F5F8F5] placeholder:text-[#A9B9AD]/60 focus:outline-none min-h-[48px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 p-2 text-[#A9B9AD] hover:text-[#F5F8F5] transition-colors duration-150 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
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
              className="w-full rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] active:scale-[0.97] motion-reduce:active:scale-100 text-[#102B20] font-bold py-3 text-sm transition-all duration-150 shadow-sm min-h-[50px] flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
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
            <p className="text-xs sm:text-[13px] text-[#A9B9AD]">
              New to BookMyPlay?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('REGISTER');
                  setRegisterStep(1);
                  setError(null);
                }}
                className="text-[#B6F45C] hover:underline font-semibold transition-colors duration-150 underline-offset-2"
              >
                Create account
              </button>
            </p>
          </div>

          {/* Divider & Expandable Demo Accounts Accordion (Collapsed by default) */}
          <div className="border-t border-[#405047]/40 pt-3">
            <button
              type="button"
              onClick={() => setShowDemoAccounts(!showDemoAccounts)}
              aria-expanded={showDemoAccounts}
              className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-[#A9B9AD] hover:text-[#F5F8F5] transition-colors duration-150 select-none min-h-[44px]"
            >
              <span>Explore demo accounts</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  showDemoAccounts ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showDemoAccounts && (
              <div className="mt-2 space-y-2 animate-fadeIn">
                <p className="text-[11px] text-[#A9B9AD] text-center font-medium mb-1">
                  Restricted to test & demonstration environments
                </p>
                <button
                  type="button"
                  onClick={() => fillQuickCreds('9876500001', 'Password123!')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#1D2B22] border border-[#405047] hover:border-[#B6F45C] active:scale-[0.98] motion-reduce:active:scale-100 text-xs text-[#A9B9AD] flex items-center justify-between min-h-[48px] transition-all duration-150"
                >
                  <div>
                    <span className="font-bold text-[#F5F8F5]">Owner:</span> Vikram Singh
                    <span className="text-[11px] text-[#A9B9AD] block">Skyline Arena</span>
                  </div>
                  <span className="text-[11px] text-[#B6F45C] font-semibold bg-[#102B20] px-2.5 py-1 rounded-md border border-[#405047]">
                    Auto Fill
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fillQuickCreds('9876500002', 'Password123!')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#1D2B22] border border-[#405047] hover:border-[#B6F45C] active:scale-[0.98] motion-reduce:active:scale-100 text-xs text-[#A9B9AD] flex items-center justify-between min-h-[48px] transition-all duration-150"
                >
                  <div>
                    <span className="font-bold text-[#F5F8F5]">Player:</span> Rahul Sharma
                    <span className="text-[11px] text-[#A9B9AD] block">Football & Cricket</span>
                  </div>
                  <span className="text-[11px] text-[#B6F45C] font-semibold bg-[#102B20] px-2.5 py-1 rounded-md border border-[#405047]">
                    Auto Fill
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fillQuickCreds('9876500003', 'Password123!')}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#1D2B22] border border-[#405047] hover:border-[#B6F45C] active:scale-[0.98] motion-reduce:active:scale-100 text-xs text-[#A9B9AD] flex items-center justify-between min-h-[48px] transition-all duration-150"
                >
                  <div>
                    <span className="font-bold text-[#F5F8F5]">Coach:</span> Rajesh Nair
                    <span className="text-[11px] text-[#A9B9AD] block">Badminton Pro</span>
                  </div>
                  <span className="text-[11px] text-[#B6F45C] font-semibold bg-[#102B20] px-2.5 py-1 rounded-md border border-[#405047]">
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
        <div className="space-y-5">
          {/* Minimal Two-Step Progress Indicator */}
          <div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-1 bg-[#B6F45C] rounded-full transition-all duration-150" />
              <div className="h-1 bg-[#405047]/50 rounded-full transition-all duration-150" />
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs font-semibold text-[#A9B9AD]">Step 1 of 2</span>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#F5F8F5] tracking-tight">
              Create your account
            </h2>
            <p className="text-xs sm:text-[13px] text-[#A9B9AD] mt-1">
              How would you like to use BookMyPlay?
            </p>
          </div>

          {/* Three Selectable Compact Role Options */}
          <div className="space-y-3">
            {/* 1. Player */}
            <button
              type="button"
              onClick={() => selectRoleAndAdvance('PLAYER')}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-150 active:scale-[0.98] motion-reduce:active:scale-100 flex items-center gap-3.5 min-h-[68px] ${
                role === 'PLAYER'
                  ? 'bg-[#1D2B22] border-[#B6F45C]'
                  : 'bg-[#1D2B22]/70 border-[#405047] hover:border-[#A9B9AD]'
              }`}
            >
              <div
                className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  role === 'PLAYER'
                    ? 'bg-[#102B20] text-[#B6F45C]'
                    : 'bg-[#16221B] text-[#A9B9AD]'
                }`}
              >
                <Trophy className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0 pr-1">
                <p className="text-sm font-bold text-[#F5F8F5] leading-tight">Player</p>
                <p className="text-xs text-[#A9B9AD] mt-0.5 leading-snug">
                  Book courts and find people to play with.
                </p>
              </div>
              {/* Radio Indicator */}
              <div
                className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${
                  role === 'PLAYER'
                    ? 'border-[#B6F45C] bg-[#B6F45C]'
                    : 'border-[#405047]'
                }`}
              >
                {role === 'PLAYER' && (
                  <div className="h-2 w-2 rounded-full bg-[#102B20]" />
                )}
              </div>
            </button>

            {/* 2. Turf / Equipment Owner */}
            <button
              type="button"
              onClick={() => selectRoleAndAdvance('OWNER')}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-150 active:scale-[0.98] motion-reduce:active:scale-100 flex items-center gap-3.5 min-h-[68px] ${
                role === 'OWNER'
                  ? 'bg-[#1D2B22] border-[#B6F45C]'
                  : 'bg-[#1D2B22]/70 border-[#405047] hover:border-[#A9B9AD]'
              }`}
            >
              <div
                className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  role === 'OWNER'
                    ? 'bg-[#102B20] text-[#B6F45C]'
                    : 'bg-[#16221B] text-[#A9B9AD]'
                }`}
              >
                <Building2 className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0 pr-1">
                <p className="text-sm font-bold text-[#F5F8F5] leading-tight">
                  Turf / Equipment Owner
                  <span className="sr-only">Turf Owner</span>
                </p>
                <p className="text-xs text-[#A9B9AD] mt-0.5 leading-snug">
                  List your facilities and manage bookings.
                </p>
              </div>
              {/* Radio Indicator */}
              <div
                className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${
                  role === 'OWNER'
                    ? 'border-[#B6F45C] bg-[#B6F45C]'
                    : 'border-[#405047]'
                }`}
              >
                {role === 'OWNER' && (
                  <div className="h-2 w-2 rounded-full bg-[#102B20]" />
                )}
              </div>
            </button>

            {/* 3. Coach */}
            <button
              type="button"
              onClick={() => selectRoleAndAdvance('COACH')}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-150 active:scale-[0.98] motion-reduce:active:scale-100 flex items-center gap-3.5 min-h-[68px] ${
                role === 'COACH'
                  ? 'bg-[#1D2B22] border-[#B6F45C]'
                  : 'bg-[#1D2B22]/70 border-[#405047] hover:border-[#A9B9AD]'
              }`}
            >
              <div
                className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  role === 'COACH'
                    ? 'bg-[#102B20] text-[#B6F45C]'
                    : 'bg-[#16221B] text-[#A9B9AD]'
                }`}
              >
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0 pr-1">
                <p className="text-sm font-bold text-[#F5F8F5] leading-tight">Coach</p>
                <p className="text-xs text-[#A9B9AD] mt-0.5 leading-snug">
                  Connect with players and share your skills.
                </p>
              </div>
              {/* Radio Indicator */}
              <div
                className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${
                  role === 'COACH'
                    ? 'border-[#B6F45C] bg-[#B6F45C]'
                    : 'border-[#405047]'
                }`}
              >
                {role === 'COACH' && (
                  <div className="h-2 w-2 rounded-full bg-[#102B20]" />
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
            className="w-full rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] active:scale-[0.97] motion-reduce:active:scale-100 text-[#102B20] font-bold py-3 text-sm transition-all duration-150 shadow-sm min-h-[50px] flex items-center justify-center gap-2 mt-2"
          >
            Continue
          </button>

          {/* Back to Login Link */}
          <div className="text-center pt-1">
            <p className="text-xs sm:text-[13px] text-[#A9B9AD]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('LOGIN');
                  setError(null);
                }}
                className="text-[#B6F45C] hover:underline font-semibold transition-colors duration-150 underline-offset-2"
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
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9B9AD] hover:text-[#F5F8F5] transition-colors duration-150 min-h-[44px] -ml-1 px-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
              <span className="text-xs font-semibold text-[#A9B9AD]">Step 2 of 2</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-1 bg-[#B6F45C] rounded-full transition-all duration-150" />
              <div className="h-1 bg-[#B6F45C] rounded-full transition-all duration-150" />
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-[#F5F8F5] tracking-tight">
              Set up your account
            </h2>
            <p className="text-xs sm:text-[13px] text-[#A9B9AD] mt-1">
              Registering as{' '}
              <span className="font-semibold text-[#B6F45C]">
                {roleLabelMap[role]}
              </span>
            </p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-[#F5F8F5] mb-1.5">
                Full name
              </label>
              <input
                type="text"
                required
                placeholder="Enter your full name"
                aria-label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl bg-[#1D2B22] border border-[#405047] focus:border-[#B6F45C] px-3.5 py-3 text-sm text-[#F5F8F5] placeholder:text-[#A9B9AD]/60 focus:outline-none min-h-[48px] transition-colors duration-150"
              />
            </div>

            {/* Mobile number with +91 */}
            <div>
              <label className="block text-xs font-semibold text-[#F5F8F5] mb-1.5">
                Mobile number
              </label>
              <div className="flex items-center rounded-xl bg-[#1D2B22] border border-[#405047] focus-within:border-[#B6F45C] transition-colors duration-150 overflow-hidden">
                <span className="px-3.5 py-3 text-xs font-bold text-[#F5F8F5] bg-[#16221B] border-r border-[#405047] select-none tracking-tight min-h-[48px] flex items-center">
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
                  className="w-full bg-transparent px-3.5 py-3 text-sm text-[#F5F8F5] placeholder:text-[#A9B9AD]/60 focus:outline-none min-h-[48px] tabular-nums"
                />
              </div>
            </div>

            {/* Password with Eye Toggle */}
            <div>
              <label className="block text-xs font-semibold text-[#F5F8F5] mb-1.5">
                Password
              </label>
              <div className="relative flex items-center rounded-xl bg-[#1D2B22] border border-[#405047] focus-within:border-[#B6F45C] transition-colors duration-150">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Create a password"
                  aria-label="Password (min 6 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent pl-3.5 pr-12 py-3 text-sm text-[#F5F8F5] placeholder:text-[#A9B9AD]/60 focus:outline-none min-h-[48px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 p-2 text-[#A9B9AD] hover:text-[#F5F8F5] transition-colors duration-150 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-[#A9B9AD] mt-1">
                Use at least 8 characters.
              </p>
            </div>

            {/* Optional Primary Sport if Coach */}
            {role === 'COACH' && (
              <div>
                <label className="block text-xs font-semibold text-[#F5F8F5] mb-1.5">
                  Primary Sport <span className="text-[#A9B9AD] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Badminton, Football, Cricket"
                  value={primarySport}
                  onChange={(e) => setPrimarySport(e.target.value)}
                  className="w-full rounded-xl bg-[#1D2B22] border border-[#405047] focus:border-[#B6F45C] px-3.5 py-3 text-sm text-[#F5F8F5] placeholder:text-[#A9B9AD]/60 focus:outline-none min-h-[48px] transition-colors duration-150"
                />
              </div>
            )}

            {/* Terms of Service & Privacy Policy Checkbox */}
            <div className="pt-0.5">
              <label className="flex items-start gap-2.5 cursor-pointer select-none min-h-[44px] py-1">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`h-4.5 w-4.5 rounded border mt-0.5 flex items-center justify-center transition-colors duration-150 flex-shrink-0 ${
                    agreedTerms
                      ? 'bg-[#B6F45C] border-[#B6F45C] text-[#102B20]'
                      : 'border-[#405047] bg-[#1D2B22]'
                  }`}
                >
                  {agreedTerms && <Check className="h-3 w-3 stroke-[3]" />}
                </div>
                <span className="text-xs text-[#A9B9AD] leading-normal">
                  I agree to the{' '}
                  <span className="text-[#F5F8F5] hover:underline">Terms of Service</span> and{' '}
                  <span className="text-[#F5F8F5] hover:underline">Privacy Policy</span>.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] active:scale-[0.97] motion-reduce:active:scale-100 text-[#102B20] font-bold py-3 text-sm transition-all duration-150 shadow-sm min-h-[50px] flex items-center justify-center gap-2 disabled:opacity-50"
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
            <p className="text-xs sm:text-[13px] text-[#A9B9AD]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('LOGIN');
                  setError(null);
                }}
                className="text-[#B6F45C] hover:underline font-semibold transition-colors duration-150 underline-offset-2"
              >
                Log in
              </button>
            </p>
          </div>
        </div>
      )}
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen min-h-[100dvh] bg-[#101813]" />}>
      <LoginFormContent />
    </Suspense>
  );
}
