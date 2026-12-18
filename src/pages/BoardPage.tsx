import { useMemo, useState } from 'react';
import {
  Bike,
  Check,
  Clock,
  Filter,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { RidePostType, VehicleType } from '../types';
import { useApp } from '../context/AppContext';
import { calculateRouteFare } from '../utils/fareCalculator';
import {
  formatBdt,
  formatPerPersonBdt,
  getCurrentTimeHHMM,
  getVehicleLabel,
  toBnDigits,
} from '../utils/bengali';
import { LocationSelect } from '../components/LocationSelect';
import { FareBreakdownCard } from '../components/FareBreakdownCard';

export function BoardPage() {
  const {
    user,
    locations,
    officialFares,
    rateConfig,
    rides,
    createRidePost,
    deleteRidePost,
    requestJoinRide,
    showToast,
    setActiveTab,
  } = useApp();

  // Filters
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');
  const [filterVehicle, setFilterVehicle] = useState<string>('all');
  const [filterMinSeats, setFilterMinSeats] = useState<number>(1);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  // Create Post Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [postType, setPostType] = useState<RidePostType>('share');
  const [fromId, setFromId] = useState('zero_point');
  const [fromIsCustom, setFromIsCustom] = useState(false);
  const [fromCustomName, setFromCustomName] = useState('');
  const [fromRefId, setFromRefId] = useState('zero_point');
  const [toId, setToId] = useState('biology_faculty');
  const [toIsCustom, setToIsCustom] = useState(false);
  const [toCustomName, setToCustomName] = useState('');
  const [toRefId, setToRefId] = useState('zero_point');
  const [vehicle, setVehicle] = useState<VehicleType>('rickshaw');
  const [departureTime, setDepartureTime] = useState(getCurrentTimeHHMM);
  const [availableSeats, setAvailableSeats] = useState<number>(2);
  const [note, setNote] = useState('');

  const handlePostTypeChange = (type: RidePostType) => {
    setPostType(type);
    if (type === 'bike_pillion') {
      setVehicle('bike');
      setAvailableSeats(1);
    }
  };

  const modalFarePreview = useMemo(() => {
    const fLoc = fromIsCustom ? null : locations.find((l) => l.id === fromId) ?? null;
    const tLoc = toIsCustom ? null : locations.find((l) => l.id === toId) ?? null;
    const fRef = fromRefId ? locations.find((l) => l.id === fromRefId) ?? null : null;
    const tRef = toRefId ? locations.find((l) => l.id === toRefId) ?? null : null;
    const totalPassengers = Math.min(5, Math.max(2, availableSeats + 1));

    return calculateRouteFare({
      fromLocation: fLoc,
      toLocation: tLoc,
      fromCustomName: fromIsCustom ? fromCustomName : undefined,
      toCustomName: toIsCustom ? toCustomName : undefined,
      fromReferenceLocation: fRef,
      toReferenceLocation: tRef,
      vehicle,
      passengerCount: totalPassengers,
      officialFares,
      rateConfig,
    });
  }, [
    locations,
    fromId,
    fromIsCustom,
    fromCustomName,
    fromRefId,
    toId,
    toIsCustom,
    toCustomName,
    toRefId,
    vehicle,
    availableSeats,
    officialFares,
    rateConfig,
  ]);

  const filteredRides = useMemo(() => {
    return rides.filter((ride) => {
      if (filterFrom && ride.fromId !== filterFrom) return false;
      if (filterTo && ride.toId !== filterTo) return false;
      if (filterVehicle !== 'all' && ride.vehicle !== filterVehicle) return false;
      if (ride.availableSeats < filterMinSeats) return false;
      return true;
    });
  }, [rides, filterFrom, filterTo, filterVehicle, filterMinSeats]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setShowCreateModal(false);
      setActiveTab('profile');
      showToast('রাইড পোস্ট করতে প্রথমে লগইন করুন।', 'info');
      return;
    }

    const fromName = fromIsCustom
      ? fromCustomName.trim()
      : locations.find((l) => l.id === fromId)?.name ?? '';
    const toName = toIsCustom
      ? toCustomName.trim()
      : locations.find((l) => l.id === toId)?.name ?? '';

    if (!fromName || !toName) {
      showToast('অনুগ্রহ করে শুরু ও গন্তব্য স্থান সঠিকভাবে দিন।', 'error');
      return;
    }

    createRidePost({
      postType,
      fromId,
      fromName,
      fromIsCustom,
      fromRefId: fromIsCustom ? fromRefId : undefined,
      toId,
      toName,
      toIsCustom,
      toRefId: toIsCustom ? toRefId : undefined,
      vehicle,
      departureTime,
      availableSeats,
      note,
    });

    setShowCreateModal(false);
    setNote('');
  };

  const handleJoin = async (rideId: string) => {
    setJoiningId(rideId);
    try {
      await requestJoinRide(rideId);
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <div className="space-y-5 pb-8 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#087F5B]">শিক্ষার্থী কমিউনিটি বোর্ড</p>
          <h1 className="text-2xl font-bold text-[#17231E]">রাইড বোর্ড</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!user) {
              setActiveTab('profile');
              showToast('নতুন পোস্ট প্রকাশ করতে লগইন করুন।', 'info');
              return;
            }
            setShowCreateModal(true);
          }}
          className="min-h-[46px] px-5 rounded-xl bg-[#087F5B] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#075B45] transition-colors shadow-sm whitespace-nowrap cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>নতুন পোস্ট</span>
        </button>
      </div>

      {/* Filters Panel */}
      <div className="glass-surface rounded-2xl p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#17231E] mb-3">
          <Filter className="h-3.5 w-3.5 text-[#087F5B]" />
          <span>ফিল্টার করুন</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
            aria-label="শুরুর স্থান ফিল্টার"
            className="min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
          >
            <option value="">শুরু: সব স্থান</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
            aria-label="গন্তব্য ফিল্টার"
            className="min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
          >
            <option value="">গন্তব্য: সব স্থান</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            value={filterVehicle}
            onChange={(e) => setFilterVehicle(e.target.value)}
            aria-label="যানবাহন ফিল্টার"
            className="min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
          >
            <option value="all">যানবাহন: সব</option>
            <option value="rickshaw">রিকশা</option>
            <option value="cng">CNG</option>
            <option value="bike">বাইক</option>
          </select>

          <select
            value={filterMinSeats}
            onChange={(e) => setFilterMinSeats(Number(e.target.value))}
            aria-label="ন্যূনতম সিট ফিল্টার"
            className="min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
          >
            <option value={1}>সিট: অন্তত ১টি খালি</option>
            <option value={2}>সিট: অন্তত ২টি খালি</option>
            <option value={3}>সিট: অন্তত ৩টি খালি</option>
          </select>
        </div>
      </div>

      {/* Board Posts */}
      {filteredRides.length === 0 ? (
        <div className="glass-surface rounded-3xl p-10 text-center">
          <p className="text-base font-semibold text-[#17231E]">
            ফিল্টারের সাথে মিলে এমন কোনো পোস্ট পাওয়া যায়নি
          </p>
          <p className="mt-1.5 text-sm text-[#718078]">
            ফিল্টার রিসেট করুন অথবা নতুন রাইড শেয়ার পোস্ট তৈরি করুন।
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterFrom('');
              setFilterTo('');
              setFilterVehicle('all');
              setFilterMinSeats(1);
            }}
            className="mt-4 min-h-[42px] px-4 rounded-xl border border-[#E1EBE5] bg-white text-sm font-medium text-[#075B45] hover:bg-[#E8F5EF] cursor-pointer"
          >
            ফিল্টার রিসেট করুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRides.map((ride) => {
            const isOwner = user?.id === ride.ownerId;
            const isRequested = user ? ride.pendingRequestIds.includes(user.id) : false;
            const isLoading = joiningId === ride.id;

            return (
              <article
                key={ride.id}
                className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-[#718078] flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-[#075B45]">
                        {ride.postType === 'bike_pillion'
                          ? 'বাইক আছে, পেছনের সিট খালি'
                          : 'রাইড শেয়ার'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getVehicleLabel(ride.vehicle)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {ride.departureLabel}
                      </span>
                    </div>

                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => deleteRidePost(ride.id)}
                        className="p-2 rounded-lg text-[#718078] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                        aria-label="নিজের পোস্ট মুছে ফেলুন"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="mt-2 text-base font-semibold text-[#17231E]">
                    {ride.fromName} → {ride.toName}
                  </h3>

                  <p className="mt-1 text-xs text-[#718078] flex items-center gap-1.5 flex-wrap">
                    <span className="text-[#17231E] font-medium">{ride.ownerName}</span>
                    {ride.ownerVerified && (
                      <ShieldCheck className="h-3.5 w-3.5 text-[#087F5B]" />
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{ride.ownerDept}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="h-3.5 w-3.5" />
                      {toBnDigits(ride.availableSeats)} সিট খালি
                    </span>
                  </p>

                  {ride.note && (
                    <p className="mt-2.5 text-sm text-[#17231E]/85 leading-relaxed">
                      {ride.note}
                    </p>
                  )}
                </div>

                <div className="pt-3.5 border-t border-[#E1EBE5] flex items-center justify-between gap-4">
                  <div className="tabular-nums">
                    <p className="text-base font-bold text-[#075B45]">
                      {ride.perPersonFare !== null
                        ? `${formatPerPersonBdt(ride.perPersonFare)} / জন`
                        : 'আলোচনা সাপেক্ষে'}
                    </p>
                    <p className="text-xs text-[#718078]">
                      মোট {ride.totalFare !== null ? formatBdt(ride.totalFare) : '—'}
                      {ride.isOfficialFare ? ' · অফিসিয়াল' : ' · আনুমানিক'}
                    </p>
                  </div>

                  {isOwner ? (
                    <span className="text-xs font-medium text-[#718078]">আপনার পোস্ট</span>
                  ) : isRequested ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#075B45]">
                      <Check className="h-4 w-4" />
                      অনুরোধ পাঠানো হয়েছে
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => void handleJoin(ride.id)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#087F5B] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#075B45] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                    >
                      {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>যোগ দিতে অনুরোধ করুন</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Ride Post Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#17231E]/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="নতুন রাইড পোস্ট তৈরি করুন"
        >
          <form
            onSubmit={handlePublish}
            className="w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl border border-[#E1EBE5] space-y-4"
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E1EBE5]">
              <h2 className="text-lg font-bold text-[#17231E]">নতুন রাইড পোস্ট প্রকাশ করুন</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="h-10 w-10 rounded-full flex items-center justify-center text-[#718078] hover:bg-[#E8F5EF] cursor-pointer"
                aria-label="বন্ধ করুন"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Post Type Toggle */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E8F5EF]/80 border border-[#E1EBE5]">
              <button
                type="button"
                onClick={() => handlePostTypeChange('share')}
                className={`min-h-[42px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  postType === 'share'
                    ? 'bg-white text-[#075B45] shadow-xs'
                    : 'text-[#718078]'
                }`}
              >
                রাইড শেয়ার
              </button>
              <button
                type="button"
                onClick={() => handlePostTypeChange('bike_pillion')}
                className={`min-h-[42px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  postType === 'bike_pillion'
                    ? 'bg-white text-[#075B45] shadow-xs'
                    : 'text-[#718078]'
                }`}
              >
                <Bike className="h-3.5 w-3.5" />
                <span>বাইক আছে, পেছনের সিট খালি</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <LocationSelect
                label="কোথা থেকে?"
                placeholder="শুরুর স্থান"
                locations={locations}
                selectedId={fromId}
                isCustom={fromIsCustom}
                customName={fromCustomName}
                referenceLocationId={fromRefId}
                onChange={(next) => {
                  setFromId(next.selectedId);
                  setFromIsCustom(next.isCustom);
                  setFromCustomName(next.customName);
                  setFromRefId(next.referenceLocationId);
                }}
              />
              <LocationSelect
                label="কোথায়?"
                placeholder="গন্তব্য স্থান"
                locations={locations}
                selectedId={toId}
                isCustom={toIsCustom}
                customName={toCustomName}
                referenceLocationId={toRefId}
                onChange={(next) => {
                  setToId(next.selectedId);
                  setToIsCustom(next.isCustom);
                  setToCustomName(next.customName);
                  setToRefId(next.referenceLocationId);
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#718078] mb-1">
                  যানবাহন
                </label>
                <select
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value as VehicleType)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
                >
                  <option value="rickshaw">রিকশা</option>
                  <option value="cng">CNG</option>
                  <option value="bike">বাইক</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#718078] mb-1">
                  ছাড়ার সময়
                </label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm tabular-nums focus:border-[#087F5B] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#718078] mb-1">
                  খালি সিট
                </label>
                <select
                  value={availableSeats}
                  onChange={(e) => setAvailableSeats(Number(e.target.value))}
                  className="w-full min-h-[44px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm focus:border-[#087F5B] focus:outline-none"
                >
                  {[1, 2, 3, 4].map((s) => (
                    <option key={s} value={s}>
                      {toBnDigits(s)}টি সিট খালি
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">
                সংক্ষিপ্ত নোট (ঐচ্ছিক)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="যেমন: জিরো পয়েন্টে ৫ মিনিট অপেক্ষা করব, হেলমেট সাথে আছে..."
                className="w-full rounded-xl border border-[#E1EBE5] bg-white p-3 text-sm text-[#17231E] placeholder:text-[#718078]/70 focus:border-[#087F5B] focus:outline-none"
              />
            </div>

            <FareBreakdownCard result={modalFarePreview} compact />

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 min-h-[46px] rounded-xl border border-[#E1EBE5] text-sm font-medium text-[#17231E] hover:bg-[#F8FBF9] cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[46px] rounded-xl bg-[#087F5B] text-sm font-semibold text-white hover:bg-[#075B45] cursor-pointer"
              >
                পোস্ট প্রকাশ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
