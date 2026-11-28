'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Upload, Trash2, AlertCircle } from 'lucide-react';

const SPORTS_OPTIONS = ['Football', 'Cricket', 'Badminton', 'Tennis', 'Basketball', 'Volleyball'];
const AMENITIES_OPTIONS = ['Floodlights', 'Changing Room', 'Parking', 'Drinking Water', 'Washroom', 'Seating Stands', 'Cafeteria'];

export default function NewTurfPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Raipur');
  const [description, setDescription] = useState('');
  const [hourlyRateInr, setHourlyRateInr] = useState('800');
  const [openingTime, setOpeningTime] = useState('06:00');
  const [closingTime, setClosingTime] = useState('23:00');
  const [turfSize, setTurfSize] = useState('7-a-side / Box Cricket');

  const [selectedSports, setSelectedSports] = useState<string[]>(['Football', 'Cricket']);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['Floodlights', 'Parking', 'Drinking Water']);

  const [images, setImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=800&q=80',
  ]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSport = (sport: string) => {
    setSelectedSports((prev) =>
      prev.includes(sport) ? prev.filter((s) => s !== sport) : [...prev, sport]
    );
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', files[0]);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to upload photo.');
        setUploading(false);
        return;
      }

      setImages((prev) => [...prev, data.url]);
      setUploading(false);
    } catch {
      setError('Upload error. Please try again.');
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedSports.length) {
      setError('Please select at least one supported sport.');
      return;
    }

    if (!images.length) {
      setError('At least one turf photograph is required.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/turfs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          address,
          city,
          description,
          hourlyRateInr,
          openingTime,
          closingTime,
          turfSize,
          sports: selectedSports,
          amenities: selectedAmenities,
          images,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to create turf listing.');
        setSubmitting(false);
        return;
      }

      router.push('/owner');
      router.refresh();
    } catch {
      setError('Network error while saving listing.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <Link href="/owner" className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 min-h-[44px]">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <span className="text-xs font-bold text-slate-900">List New Facility</span>
      </div>

      <main className="p-4 sm:p-6 max-w-xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Facility Onboarding</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter your turf details, pricing, and operating hours for player bookings.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Turf Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Turf / Arena Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Raipur Super Turf Arena"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 min-h-[44px]"
              />
            </div>

            {/* Address & City */}
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Street Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Plot 12, VIP Road, Near Magneto Mall"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 min-h-[44px]"
                />
              </div>
            </div>

            {/* Sports Multi-Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Supported Sports * (Select at least one)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SPORTS_OPTIONS.map((sport) => {
                  const selected = selectedSports.includes(sport);
                  return (
                    <button
                      key={sport}
                      type="button"
                      onClick={() => toggleSport(sport)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors min-h-[38px] ${
                        selected
                          ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {sport}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hourly Rate & Hours */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rate (₹/hour) *
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  step={50}
                  value={hourlyRateInr}
                  onChange={(e) => setHourlyRateInr(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 min-h-[44px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Opening Time *
                </label>
                <input
                  type="time"
                  required
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 min-h-[44px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Closing Time *
                </label>
                <input
                  type="time"
                  required
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 min-h-[44px] tabular-nums"
                />
              </div>
            </div>

            {/* Turf Dimensions */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Turf Size / Specification
              </label>
              <input
                type="text"
                placeholder="e.g. 7-a-side Football or 120x80 ft Box Cricket"
                value={turfSize}
                onChange={(e) => setTurfSize(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 min-h-[44px]"
              />
            </div>

            {/* Amenities Multi-Select */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Amenities Available at Venue
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AMENITIES_OPTIONS.map((amenity) => {
                  const selected = selectedAmenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`px-2.5 py-1 rounded-md text-xs border transition-colors min-h-[34px] ${
                        selected
                          ? 'bg-slate-800 text-white border-slate-800 font-medium'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brief Description (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Describe your turf quality, grass height, lighting standards..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600"
              />
            </div>

            {/* Photographs Section */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Turf Photographs * (At least 1 required)
              </label>

              {/* Uploaded Images Preview Grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {images.map((imgUrl, idx) => (
                  <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-24">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgUrl} alt={`Photo ${idx + 1}`} className="h-full w-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                        Cover Photo
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-white/90 text-rose-600 p-1 rounded hover:bg-white min-h-[30px] min-w-[30px] flex items-center justify-center shadow-sm"
                      title="Remove Photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                {/* Upload Button */}
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg h-24 hover:border-emerald-500 hover:bg-emerald-50/50 cursor-pointer transition-colors">
                  <Upload className="h-5 w-5 text-slate-400 mb-1" />
                  <span className="text-[11px] font-medium text-slate-600">
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition-all min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? 'Publishing Facility...' : 'Publish Turf Listing'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
