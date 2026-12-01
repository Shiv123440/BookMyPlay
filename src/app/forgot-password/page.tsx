'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AuthShell from '@/components/AuthShell';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <AuthShell
      heroTitle="Your next game awaits."
      heroSubtitle="Play. Connect. Learn. Earn."
    >
      <div className="space-y-5">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9B9AD] hover:text-[#F5F8F5] transition-colors duration-150 min-h-[44px] -ml-1 px-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Login</span>
        </Link>

        <div>
          <h2 className="text-xl font-bold text-[#F5F8F5] tracking-tight">
            Reset your password
          </h2>
          <p className="text-xs sm:text-[13px] text-[#A9B9AD] mt-1">
            Enter your registered mobile number to receive verification instructions.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs font-medium flex items-start gap-2 shadow-sm animate-fadeIn"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-rose-600 mt-1 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="bg-[#1D2B22] border border-[#405047] rounded-2xl p-5 text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-[#B6F45C] mx-auto" />
            <h3 className="text-sm font-bold text-[#F5F8F5]">Reset instructions sent!</h3>
            <p className="text-xs text-[#A9B9AD]">
              If an account exists for <span className="font-semibold text-[#F5F8F5]">+91 {phone}</span>, you will receive an SMS with verification instructions shortly.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center mt-2 w-full rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] active:scale-[0.97] motion-reduce:active:scale-100 text-[#102B20] font-bold py-3 text-xs transition-all duration-150 min-h-[48px]"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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

            <button
              type="submit"
              className="w-full rounded-xl bg-[#B6F45C] hover:bg-[#c5f876] active:scale-[0.97] motion-reduce:active:scale-100 text-[#102B20] font-bold py-3 text-sm transition-all duration-150 shadow-sm min-h-[50px] flex items-center justify-center gap-2 mt-1"
            >
              Send Verification Code
            </button>
          </form>
        )}
      </div>
    </AuthShell>
  );
}
