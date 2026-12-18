import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MapPin,
  Plus,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CampusLocation,
  EstimatedRateConfig,
  LocationCategory,
  VerificationStatus,
} from '../types';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS } from '../data/locations';
import { OFFICIAL_SOURCE_LABEL } from '../utils/fareCalculator';
import { formatBdt, toBnDigits } from '../utils/bengali';

type AdminSubTab = 'verifications' | 'locations' | 'fares' | 'rates';

export function AdminPage() {
  const {
    user,
    verifications,
    locations,
    officialFares,
    rateConfig,
    updateVerificationStatus,
    upsertLocation,
    deleteLocation,
    upsertOfficialFare,
    deleteOfficialFare,
    updateRateConfig,
    resetAllDemoData,
    setActiveTab,
    showToast,
  } = useApp();

  const [subTab, setSubTab] = useState<AdminSubTab>('verifications');

  // Location editor state
  const [locSearch, setLocSearch] = useState('');
  const [editingLocId, setEditingLocId] = useState<string | null>(null);
  const [locName, setLocName] = useState('');
  const [locCat, setLocCat] = useState<LocationCategory>('landmark');
  const [locLat, setLocLat] = useState('');
  const [locLng, setLocLng] = useState('');
  const [locVerified, setLocVerified] = useState(false);

  // Official Fare editor state
  const [fareSearch, setFareSearch] = useState('');
  const [fareFromId, setFareFromId] = useState('zero_point');
  const [fareToId, setFareToId] = useState('shaheed_minar');
  const [fareAmount, setFareAmount] = useState('15');

  // Estimated Rates editor state
  const [draftRates, setDraftRates] = useState<EstimatedRateConfig>(rateConfig);

  // Protect route strictly for admin role
  if (!user || user.role !== 'admin') {
    return (
      <div className="py-12 max-w-md mx-auto">
        <div className="glass-surface rounded-3xl p-8 text-center">
          <Shield className="h-10 w-10 text-[#718078] mx-auto" />
          <h1 className="mt-4 text-xl font-bold text-[#17231E]">প্রবেশাধিকার সংরক্ষিত</h1>
          <p className="mt-2 text-sm text-[#718078]">
            অ্যাডমিন ড্যাশবোর্ড শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্টের জন্য উন্মুক্ত।
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#087F5B] text-white text-sm font-semibold hover:bg-[#075B45] cursor-pointer"
          >
            প্রোফাইলে ফিরুন
          </button>
        </div>
      </div>
    );
  }

  const filteredLocations = useMemo(() => {
    const q = locSearch.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter((l) => l.name.toLowerCase().includes(q));
  }, [locations, locSearch]);

  const filteredFares = useMemo(() => {
    const q = fareSearch.trim().toLowerCase();
    if (!q) return officialFares;
    return officialFares.filter(
      (f) => f.fromName.toLowerCase().includes(q) || f.toName.toLowerCase().includes(q),
    );
  }, [officialFares, fareSearch]);

  const startEditLocation = (loc: CampusLocation) => {
    setEditingLocId(loc.id);
    setLocName(loc.name);
    setLocCat(loc.category);
    setLocLat(loc.lat !== null ? String(loc.lat) : '');
    setLocLng(loc.lng !== null ? String(loc.lng) : '');
    setLocVerified(loc.verified);
  };

  const resetLocationForm = () => {
    setEditingLocId(null);
    setLocName('');
    setLocCat('landmark');
    setLocLat('');
    setLocLng('');
    setLocVerified(false);
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName.trim()) return;
    const parsedLat = locLat.trim() ? Number(locLat) : null;
    const parsedLng = locLng.trim() ? Number(locLng) : null;
    const hasCoords = parsedLat !== null && parsedLng !== null && Number.isFinite(parsedLat) && Number.isFinite(parsedLng);

    if (locVerified && !hasCoords) {
      showToast('যাচাইকৃত চিহ্নিত করতে বৈধ অক্ষাংশ ও দ্রাঘিমাংশ দিন।', 'error');
      return;
    }

    const id = editingLocId ?? `loc_${Date.now()}`;
    upsertLocation({
      id,
      name: locName.trim(),
      category: locCat,
      lat: hasCoords ? parsedLat : null,
      lng: hasCoords ? parsedLng : null,
      verified: locVerified && hasCoords,
    });
    resetLocationForm();
  };

  const handleSaveOfficialFare = (e: React.FormEvent) => {
    e.preventDefault();
    const fromLoc = locations.find((l) => l.id === fareFromId);
    const toLoc = locations.find((l) => l.id === fareToId);
    const base = Number(fareAmount);
    if (!fromLoc || !toLoc || fromLoc.id === toLoc.id || !Number.isFinite(base) || base <= 0) {
      showToast('ভিন্ন শুরু/গন্তব্য এবং সঠিক ভাড়া লিখুন।', 'error');
      return;
    }
    upsertOfficialFare({
      id: `${fromLoc.id}__${toLoc.id}`,
      fromId: fromLoc.id,
      fromName: fromLoc.name,
      toId: toLoc.id,
      toName: toLoc.name,
      baseFare: Math.round(base),
    });
  };

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    updateRateConfig(draftRates);
  };

  const statusLabel = (s: VerificationStatus) =>
    s === 'verified' ? 'যাচাইকৃত' : s === 'pending' ? 'অপেক্ষমাণ' : 'অযাচাইকৃত';

  return (
    <div className="space-y-5 pb-8 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="h-10 w-10 rounded-full glass-surface flex items-center justify-center text-[#17231E] hover:bg-[#E8F5EF] cursor-pointer"
            aria-label="প্রোফাইলে ফিরুন"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-medium text-[#087F5B]">সংরক্ষিত পরিচালনা প্যানেল</p>
            <h1 className="text-2xl font-bold text-[#17231E]">অ্যাডমিন ড্যাশবোর্ড</h1>
          </div>
        </div>

        <button
          type="button"
          onClick={resetAllDemoData}
          className="min-h-[40px] px-3.5 rounded-xl border border-[#E1EBE5] bg-white text-xs font-medium text-[#718078] hover:text-[#17231E] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>ডেমো ডেটা রিসেট</span>
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#E8F5EF]/80 border border-[#E1EBE5] overflow-x-auto">
        {(
          [
            ['verifications', 'শিক্ষার্থী যাচাই'],
            ['locations', 'স্থান ও GPS'],
            ['fares', 'অফিসিয়াল ভাড়া'],
            ['rates', 'আনুমানিক হার'],
          ] as Array<[AdminSubTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              subTab === id
                ? 'bg-white text-[#075B45] shadow-xs'
                : 'text-[#718078] hover:text-[#17231E]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. Student Verifications */}
      {subTab === 'verifications' && (
        <section className="glass-surface rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-[#17231E]">
            শিক্ষার্থী যাচাইকরণ তালিকা ({toBnDigits(verifications.length)})
          </h2>
          <div className="divide-y divide-[#E1EBE5]">
            {verifications.map((ver) => (
              <div
                key={ver.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[#17231E]">
                    {ver.fullName}{' '}
                    <span className="font-normal text-[#718078]">
                      · আইডি {toBnDigits(ver.studentId)}
                    </span>
                  </p>
                  <p className="text-xs text-[#718078] mt-0.5">
                    {ver.department} · সেশন {ver.session}
                    {ver.phone ? ` · ${ver.phone}` : ''}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#075B45]">
                    অবস্থা: {statusLabel(ver.status)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateVerificationStatus(ver.id, 'verified')}
                    className="min-h-[38px] px-3 rounded-lg bg-[#087F5B] text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#075B45] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    অনুমোদন
                  </button>
                  <button
                    type="button"
                    onClick={() => updateVerificationStatus(ver.id, 'pending')}
                    className="min-h-[38px] px-3 rounded-lg border border-[#E1EBE5] bg-white text-[#17231E] text-xs font-medium hover:bg-[#F8FBF9] cursor-pointer"
                  >
                    অপেক্ষমাণ
                  </button>
                  <button
                    type="button"
                    onClick={() => updateVerificationStatus(ver.id, 'unverified')}
                    className="min-h-[38px] px-3 rounded-lg border border-red-200 bg-white text-red-700 text-xs font-medium inline-flex items-center gap-1 hover:bg-red-50 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    বাতিল
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. Campus Locations & Coordinates Manager */}
      {subTab === 'locations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSaveLocation}
            className="lg:col-span-4 glass-surface rounded-3xl p-5 space-y-3"
          >
            <h2 className="text-base font-semibold text-[#17231E] flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#087F5B]" />
              {editingLocId ? 'স্থান সম্পাদনা করুন' : 'নতুন স্থান যোগ করুন'}
            </h2>

            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">নাম *</label>
              <input
                type="text"
                required
                value={locName}
                onChange={(e) => setLocName(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">বিভাগ</label>
              <select
                value={locCat}
                onChange={(e) => setLocCat(e.target.value as LocationCategory)}
                className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-[#718078] mb-1">Lat</label>
                <input
                  type="text"
                  value={locLat}
                  onChange={(e) => setLocLat(e.target.value)}
                  placeholder="22.4710"
                  className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#718078] mb-1">Lng</label>
                <input
                  type="text"
                  value={locLng}
                  onChange={(e) => setLocLng(e.target.value)}
                  placeholder="91.7934"
                  className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-[#17231E] pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={locVerified}
                onChange={(e) => setLocVerified(e.target.checked)}
                className="h-4 w-4 accent-[#087F5B]"
              />
              যাচাইকৃত GPS স্থানাঙ্ক হিসেবে চিহ্নিত করুন
            </label>

            <div className="flex gap-2 pt-1">
              {editingLocId && (
                <button
                  type="button"
                  onClick={resetLocationForm}
                  className="flex-1 min-h-[42px] rounded-xl border border-[#E1EBE5] text-xs font-medium text-[#17231E] cursor-pointer"
                >
                  বাতিল
                </button>
              )}
              <button
                type="submit"
                className="flex-1 min-h-[42px] rounded-xl bg-[#087F5B] text-white text-xs font-semibold hover:bg-[#075B45] cursor-pointer"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>

          <section className="lg:col-span-8 glass-surface rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#17231E]">
                ক্যাম্পাস স্থান ({toBnDigits(filteredLocations.length)})
              </h2>
              <input
                type="text"
                value={locSearch}
                onChange={(e) => setLocSearch(e.target.value)}
                placeholder="স্থান খুঁজুন..."
                className="min-h-[40px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-white/95 border-b border-[#E1EBE5] text-xs text-[#718078]">
                  <tr>
                    <th className="py-2.5 pr-3 font-medium">স্থান</th>
                    <th className="py-2.5 px-3 font-medium">স্থানাঙ্ক</th>
                    <th className="py-2.5 px-3 font-medium">অবস্থা</th>
                    <th className="py-2.5 pl-3 text-right font-medium">ব্যবস্থা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1EBE5]/70">
                  {filteredLocations.map((loc) => (
                    <tr key={loc.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#17231E]">{loc.name}</td>
                      <td className="py-2.5 px-3 text-xs text-[#718078] tabular-nums">
                        {loc.lat !== null && loc.lng !== null
                          ? `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`
                          : 'নেই (null)'}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-xs font-medium ${
                          loc.verified ? 'text-[#075B45]' : 'text-[#8A5A00]'
                        }`}
                      >
                        {loc.verified ? 'যাচাইকৃত' : 'অযাচাইকৃত'}
                      </td>
                      <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startEditLocation(loc)}
                          className="text-xs font-medium text-[#087F5B] hover:underline mr-3 cursor-pointer"
                        >
                          সম্পাদনা
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLocation(loc.id)}
                          className="text-xs text-red-700 hover:underline cursor-pointer"
                          aria-label="মুছুন"
                        >
                          মুছুন
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 3. Official Directional Fare Records */}
      {subTab === 'fares' && (
        <div className="space-y-4">
          <form
            onSubmit={handleSaveOfficialFare}
            className="glass-surface rounded-3xl p-5 space-y-3"
          >
            <h2 className="text-sm font-semibold text-[#17231E] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#087F5B]" />
              নতুন দিকমুখী অফিসিয়াল রিকশা ভাড়া যোগ বা আপডেট করুন
            </h2>
            <p className="text-xs text-[#718078]">{OFFICIAL_SOURCE_LABEL}</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-xs text-[#718078] mb-1">শুরু (From)</label>
                <select
                  value={fareFromId}
                  onChange={(e) => setFareFromId(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#718078] mb-1">গন্তব্য (To)</label>
                <select
                  value={fareToId}
                  onChange={(e) => setFareToId(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#718078] mb-1">মূল ভাড়া (BDT)</label>
                <input
                  type="number"
                  min={5}
                  step={5}
                  required
                  value={fareAmount}
                  onChange={(e) => setFareAmount(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="min-h-[42px] rounded-xl bg-[#087F5B] text-white text-sm font-semibold hover:bg-[#075B45] cursor-pointer"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>

          <section className="glass-surface rounded-3xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#17231E]">
                দিকমুখী ভাড়া তালিকা ({toBnDigits(filteredFares.length)})
              </h2>
              <input
                type="text"
                value={fareSearch}
                onChange={(e) => setFareSearch(e.target.value)}
                placeholder="রুট খুঁজুন..."
                className="min-h-[40px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-white/95 border-b border-[#E1EBE5] text-xs text-[#718078]">
                  <tr>
                    <th className="py-2.5 pr-3 font-medium">শুরু → গন্তব্য</th>
                    <th className="py-2.5 px-3 font-medium">মূল ভাড়া</th>
                    <th className="py-2.5 pl-3 text-right font-medium">ব্যবস্থা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1EBE5]/70">
                  {filteredFares.map((f) => (
                    <tr key={f.id}>
                      <td className="py-2.5 pr-3 text-[#17231E]">
                        <span className="font-medium">{f.fromName}</span>
                        <span className="mx-1.5 text-[#718078]">→</span>
                        <span>{f.toName}</span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#075B45] tabular-nums">
                        {formatBdt(f.baseFare)}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteOfficialFare(f.id)}
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 4. Estimated Rate Config Editor */}
      {subTab === 'rates' && (
        <form onSubmit={handleSaveRates} className="glass-surface rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E1EBE5]">
            <SlidersHorizontal className="h-5 w-5 text-[#087F5B]" />
            <h2 className="text-base font-semibold text-[#17231E]">
              আনুমানিক ভাড়ার হার ও অতিরিক্ত যাত্রী নিয়ম
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                ['rickshaw', 'রিকশা'],
                ['cng', 'CNG'],
                ['bike', 'বাইক'],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                className="rounded-2xl border border-[#E1EBE5] bg-[#F8FBF9] p-4 space-y-3"
              >
                <h3 className="text-sm font-semibold text-[#17231E]">{label}</h3>
                <div>
                  <label className="block text-xs text-[#718078] mb-1">ন্যূনতম ভাড়া (BDT)</label>
                  <input
                    type="number"
                    min={5}
                    value={draftRates[key].minFare}
                    onChange={(e) =>
                      setDraftRates({
                        ...draftRates,
                        [key]: { ...draftRates[key], minFare: Number(e.target.value) },
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#718078] mb-1">প্রতি কিমি হার (BDT)</label>
                  <input
                    type="number"
                    min={5}
                    value={draftRates[key].perKm}
                    onChange={(e) =>
                      setDraftRates({
                        ...draftRates,
                        [key]: { ...draftRates[key], perKm: Number(e.target.value) },
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div>
              <label className="block text-xs text-[#718078] mb-1">সড়ক দূরত্ব গুণক</label>
              <input
                type="number"
                step="0.05"
                min="1"
                value={draftRates.roadMultiplier}
                onChange={(e) =>
                  setDraftRates({ ...draftRates, roadMultiplier: Number(e.target.value) })
                }
                className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#718078] mb-1">কম/বেশি সীমা (BDT)</label>
              <input
                type="number"
                min={10}
                value={draftRates.lowThreshold}
                onChange={(e) =>
                  setDraftRates({ ...draftRates, lowThreshold: Number(e.target.value) })
                }
                className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#718078] mb-1">সীমার নিচে +/যাত্রী</label>
              <input
                type="number"
                min={0}
                value={draftRates.lowExtraPerPassenger}
                onChange={(e) =>
                  setDraftRates({ ...draftRates, lowExtraPerPassenger: Number(e.target.value) })
                }
                className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#718078] mb-1">সীমার উপরে +/যাত্রী</label>
              <input
                type="number"
                min={0}
                value={draftRates.highExtraPerPassenger}
                onChange={(e) =>
                  setDraftRates({ ...draftRates, highExtraPerPassenger: Number(e.target.value) })
                }
                className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[46px] px-6 rounded-xl bg-[#087F5B] text-white text-sm font-semibold hover:bg-[#075B45] cursor-pointer"
          >
            হার সংরক্ষণ করুন
          </button>
        </form>
      )}
    </div>
  );
}
