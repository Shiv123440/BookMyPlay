'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Clock, Check, AlertCircle } from 'lucide-react';

interface TurfData {
  id: string;
  name: string;
  description: string | null;
  address: string;
  city: string;
  sports: string[];
  hourlyRateInr: number;
  openingTime: string;
  closingTime: string;
  amenities: string[];
  turfSize: string | null;
  images: string[];
  ownerName: string;
}

interface Slot {
  startTime: string;
  endTime: string;
  label: string;
  status: 'AVAILABLE' | 'ACCEPTED' | 'BLOCKED';
  reason?: string;
}

export default function TurfBookingClient({ turf }: { turf: TurfData }) {
  const router = useRouter();

  // Generate 7 days starting today
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const formatted = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    return { dateStr, dayLabel, formatted };
  });

  const [selectedDate, setSelectedDate] = useState(dates[0].dateStr);
  const [activeImage, setActiveImage] = useState(turf.images[0]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch slots whenever selectedDate changes
  useEffect(() => {
    let isMounted = true;
    setLoadingSlots(true);
    setSelectedSlot(null);
    setError(null);

    fetch(`/api/turfs/${turf.id}/availability?date=${selectedDate}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        if (data.success && data.slots) {
          setSlots(data.slots);
        } else {
          setSlots([]);
        }
        setLoadingSlots(false);
      })
      .catch(() => {
        if (isMounted) setLoadingSlots(false);
      });

    return () => {
      isMounted = false;
    };
  }, [turf.id, selectedDate]);

  const handleBookingSubmit = async () => {
    if (!selectedSlot) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          turfId: turf.id,
          bookingDate: selectedDate,
          startTime: selectedSlot.startTime,
          endTime: selectedSlot.endTime,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to submit request.');
        setSubmitting(false);
        // Refresh slot status on conflict
        fetch(`/api/turfs/${turf.id}/availability?date=${selectedDate}`)
          .then((r) => r.json())
          .then((d) => d.success && setSlots(d.slots));
        return;
      }

      router.push('/player/bookings?success=1');
      router.refresh();
    } catch {
      setError('A network error occurred. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <main className="p-4 sm:p-6 space-y-6 max-w-2xl mx-auto">
      {/* Photo Gallery */}
      <div className="space-y-2">
        <div className="relative h-56 sm:h-72 w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={activeImage} alt={turf.name} className="h-full w-full object-cover" />
          <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 rounded-md text-xs font-semibold text-white">
            ₹{turf.hourlyRateInr} / hour
          </div>
        </div>

        {turf.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {turf.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImage(img)}
                className={`relative h-14 w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                  activeImage === img ? 'border-emerald-600 scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Facility Header Info */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 shadow-sm">
        <div>
          <div className="flex flex-wrap gap-1 mb-1.5">
            {turf.sports.map((s, idx) => (
              <span key={idx} className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                {s}
              </span>
            ))}
          </div>
          <h1 className="text-xl font-bold text-slate-900">{turf.name}</h1>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {turf.address}, {turf.city}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-slate-700">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>Hours: <strong className="tabular-nums">{turf.openingTime} - {turf.closingTime}</strong></span>
          </div>
          {turf.turfSize && (
            <div className="text-slate-700">
              Specs: <strong>{turf.turfSize}</strong>
            </div>
          )}
        </div>

        {turf.description && (
          <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
            {turf.description}
          </p>
        )}

        {turf.amenities.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <span className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Venue Amenities
            </span>
            <div className="flex flex-wrap gap-1.5">
              {turf.amenities.map((a, idx) => (
                <span key={idx} className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 flex items-center gap-1">
                  <Check className="h-3 w-3 text-emerald-600" />
                  {a}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking Calendar & Slot Picker */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Select Date & Time Slot</h2>
          <p className="text-xs text-slate-500">Pick an available 1-hour slot to request reservation</p>
        </div>

        {/* Date Selector Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {dates.map((d) => {
            const isSelected = selectedDate === d.dateStr;
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => setSelectedDate(d.dateStr)}
                className={`flex-1 min-w-[76px] p-2 rounded-xl text-center border transition-all min-h-[52px] ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-600 text-white font-bold shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="block text-[10px] uppercase font-semibold">{d.dayLabel}</span>
                <span className="block text-xs tabular-nums mt-0.5">{d.formatted}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-700 rounded-lg flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Slot Grid */}
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-2">
            Available 1-Hour Slots ({slots.filter((s) => s.status === 'AVAILABLE').length} Open)
          </span>

          {loadingSlots ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : slots.length === 0 ? (
            <p className="text-xs text-slate-500 p-4 text-center">No slots available for this date.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slots.map((slot) => {
                const isSelected = selectedSlot?.startTime === slot.startTime;
                const isUnavailable = slot.status !== 'AVAILABLE';

                return (
                  <button
                    key={slot.startTime}
                    type="button"
                    disabled={isUnavailable}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2.5 px-3 rounded-lg text-xs font-semibold border transition-all min-h-[44px] flex flex-col items-center justify-center ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600 font-bold'
                        : isUnavailable
                        ? 'border-slate-100 bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-500'
                    }`}
                  >
                    <span className="tabular-nums">{slot.label}</span>
                    {isUnavailable && (
                      <span className="text-[9px] font-bold text-rose-600 uppercase mt-0.5">
                        {slot.status === 'ACCEPTED' ? 'Booked' : 'Blocked'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Summary Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 sm:p-4">
        <div className="mx-auto max-w-md sm:max-w-2xl md:max-w-4xl lg:max-w-5xl flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-slate-500 font-medium block">
              {selectedSlot ? `Slot: ${selectedSlot.label}` : 'Select an available slot above'}
            </span>
            <div className="text-base font-bold text-slate-900 tabular-nums">
              ₹{turf.hourlyRateInr}{' '}
              <span className="text-[11px] font-normal text-slate-500">Payable at Venue</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedSlot || submitting}
            onClick={handleBookingSubmit}
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all min-h-[48px] flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Request Booking Slot'}
          </button>
        </div>
      </div>
    </main>
  );
}
