'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AuthHero from '@/components/AuthHero';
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
    <div className="min-h-screen bg-[#0A0E0C] text-[#F5F7F5] flex flex-col justify-center items-center px-3 py-6 sm:px-4 selection:bg-[#A3E635] selection:text-[#102B20]">
      <div className="w-full max-w-[420px] rounded-3xl bg-[#0F1612] border border-[#1E2D24] shadow-2xl overflow-hidden flex flex-col">
        {/* Reusable AuthHero Banner */}
        <AuthHero
          title="Your next game awaits."
          subtitle="Play. Connect. Learn. Earn."
          badge="BookMyPlay"
        />

        {/* Content Body */}
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors min-h-[32px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Login</span>
            </Link>

            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Reset your password
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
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
              <div className="bg-[#14231A] border border-[#126B42] rounded-2xl p-5 text-center space-y-3">
                <CheckCircle2 className="h-10 w-10 text-[#A3E635] mx-auto" />
                <h3 className="text-sm font-bold text-white">Reset instructions sent!</h3>
                <p className="text-xs text-slate-300">
                  If an account exists for <span className="font-semibold text-white">+91 {phone}</span>, you will receive an SMS with verification instructions shortly.
                </p>
                <Link
                  href="/login"
                  className="inline-block mt-2 w-full rounded-xl bg-[#126B42] hover:bg-[#0E5635] text-white font-semibold py-2.5 text-xs transition-colors"
                >
                  Return to Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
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

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#126B42] hover:bg-[#0E5635] active:scale-[0.99] text-white font-semibold py-3 text-sm transition-all shadow-sm min-h-[44px] flex items-center justify-center gap-2 mt-1"
                >
                  Send Verification Code
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
