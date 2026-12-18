import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Clock,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  Check,
  Compass,
} from 'lucide-react';
import type { VehicleType } from '../types';
import { useApp } from '../context/AppContext';
import { calculateRouteFare } from '../utils/fareCalculator';
import {
  formatBdt,
  formatPerPersonBdt,
  getCurrentTimeHHMM,
  getRelativeBnTime,
  getVehicleLabel,
  toBnDigits,
} from '../utils/bengali';
import { LocationSelect } from '../components/LocationSelect';
import { FareBreakdownCard } from '../components/FareBreakdownCard';
import { RadarSearchOverlay } from '../components/RadarSearchOverlay';
import { PWAInstallButton } from '../components/PWAInstallButton';

const VEHICLE_OPTIONS: Array<{ value: VehicleType; label: string }> = [
  { value: 'rickshaw', label: 'রিকশা' },
  { value: 'cng', label: 'CNG' },
  { value: 'bike', label: 'বাইক' },
];

export function HomePage() {
  const {
    user,
    locations,
    officialFares,
    rateConfig,
    rides,
    notifications,
    markAllNotificationsRead,
    routePreview,
    setRoutePreview,
    requestJoinRide,
    setActiveTab,
  } = useApp();

  const [vehicle, setVehicle] = useState<VehicleType>('rickshaw');
  const [passengerCount, setPassengerCount] = useState<number>(2);
  const [departureTime, setDepartureTime] = useState<string>(getCurrentTimeHHMM);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearchedFilter, setHasSearchedFilter] = useState(false);
  const [joiningRideId, setJoiningRideId] = useState<string | null>(null);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [bannerError, setBannerError] = useState(false);

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const fromLocation = useMemo(
    () => (routePreview.fromIsCustom ? null : locations.find((l) => l.id === routePreview.fromId) ?? null),
    [locations, routePreview.fromId, routePreview.fromIsCustom],
  );

  const toLocation = useMemo(
    () => (routePreview.toIsCustom ? null : locations.find((l) => l.id === routePreview.toId) ?? null),
    [locations, routePreview.toId, routePreview.toIsCustom],
  );

  const fromRefLocation = useMemo(
    () => locations.find((l) => l.id === routePreview.fromRefId) ?? null,
    [locations, routePreview.fromRefId],
  );

  const toRefLocation = useMemo(
    () => locations.find((l) => l.id === routePreview.toRefId) ?? null,
    [locations, routePreview.toRefId],
  );

  const fareResult = useMemo(
    () =>
      calculateRouteFare({
        fromLocation,
        toLocation,
        fromCustomName: routePreview.fromIsCustom ? routePreview.fromCustomName : undefined,
        toCustomName: routePreview.toIsCustom ? routePreview.toCustomName : undefined,
        fromReferenceLocation: fromRefLocation,
        toReferenceLocation: toRefLocation,
        vehicle,
        passengerCount,
        officialFares,
        rateConfig,
      }),
    [
      fromLocation,
      toLocation,
      routePreview.fromIsCustom,
      routePreview.fromCustomName,
      routePreview.toIsCustom,
      routePreview.toCustomName,
      fromRefLocation,
      toRefLocation,
      vehicle,
      passengerCount,
      officialFares,
      rateConfig,
    ],
  );

  const fromDisplayName = routePreview.fromIsCustom
    ? routePreview.fromCustomName.trim() || 'কাস্টম স্থান'
    : fromLocation?.name ?? 'নির্বাচিত নয়';

  const toDisplayName = routePreview.toIsCustom
    ? routePreview.toCustomName.trim() || 'কাস্টম স্থান'
    : toLocation?.name ?? 'নির্বাচিত নয়';

  const handleSwap = () => {
    setRoutePreview({
      fromId: routePreview.toId,
      toId: routePreview.fromId,
      fromIsCustom: routePreview.toIsCustom,
      fromCustomName: routePreview.toCustomName,
      fromRefId: routePreview.toRefId,
      toIsCustom: routePreview.fromIsCustom,
      toCustomName: routePreview.fromCustomName,
      toRefId: routePreview.fromRefId,
    });
  };

  const handleSearchRiders = () => {
    setIsSearching(true);
    window.setTimeout(() => {
      setIsSearching(false);
      setHasSearchedFilter(true);
      document.getElementById('available-rides-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 1150);
  };

  const filteredRides = useMemo(() => {
    if (!hasSearchedFilter) return rides;
    const matched = rides.filter((ride) => {
      const sameVehicle = ride.vehicle === vehicle;
      const matchesFrom =
        !routePreview.fromIsCustom && routePreview.fromId
          ? ride.fromId === routePreview.fromId
          : true;
      const matchesTo =
        !routePreview.toIsCustom && routePreview.toId
          ? ride.toId === routePreview.toId
          : true;
      return sameVehicle && (matchesFrom || matchesTo);
    });
    return matched;
  }, [rides, hasSearchedFilter, vehicle, routePreview.fromId, routePreview.toId, routePreview.fromIsCustom, routePreview.toIsCustom]);

  const handleJoin = async (rideId: string) => {
    setJoiningRideId(rideId);
    try {
      await requestJoinRide(rideId);
    } finally {
      setJoiningRideId(null);
    }
  };

  const greetingName = user?.fullName?.split(' ')[0] || 'সহযাত্রী';

  return (
    <div className="space-y-6 pb-8">
      {isSearching && (
        <RadarSearchOverlay fromName={fromDisplayName} toName={toDisplayName} />
      )}

      {/* Greeting Header */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#087F5B]">সহযাত্রী · চট্টগ্রাম বিশ্ববিদ্যালয়</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#17231E] truncate">
            হ্যালো, {greetingName}!
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0 relative">
          <div className="hidden sm:block">
            <PWAInstallButton compact />
          </div>

          <button
            type="button"
            onClick={() => {
              setShowNotifPanel((prev) => !prev);
              if (!showNotifPanel && unreadNotifs > 0) {
                markAllNotificationsRead();
              }
            }}
            className="relative h-11 w-11 rounded-full glass-surface flex items-center justify-center text-[#17231E] hover:bg-[#E8F5EF] transition-colors cursor-pointer"
            aria-label="নোটিফিকেশন"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifs > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#087F5B] text-[10px] font-semibold text-white flex items-center justify-center tabular-nums">
                {toBnDigits(unreadNotifs)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="h-11 w-11 rounded-full bg-[#087F5B] text-white font-semibold text-sm flex items-center justify-center shadow-sm hover:bg-[#075B45] transition-colors cursor-pointer"
            aria-label="প্রোফাইল খুলুন"
          >
            {user?.avatarInitials || 'স'}
          </button>

          {showNotifPanel && (
            <div className="absolute right-0 top-13 z-40 w-80 max-w-[88vw] rounded-2xl border border-[#E1EBE5] bg-white shadow-2xl p-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E1EBE5]">
                <h2 className="text-sm font-semibold text-[#17231E]">নোটিফিকেশন</h2>
                <button
                  type="button"
                  onClick={() => setShowNotifPanel(false)}
                  className="text-xs text-[#718078] hover:text-[#17231E] cursor-pointer"
                >
                  বন্ধ
                </button>
              </div>
              <div className="mt-2.5 space-y-2.5 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#718078] py-4 text-center">
                    কোনো নতুন নোটিফিকেশন নেই।
                  </p>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="pb-2.5 border-b border-[#E1EBE5]/70 last:border-b-0 last:pb-0"
                    >
                      <p className="text-xs font-semibold text-[#17231E]">{notif.title}</p>
                      <p className="text-xs text-[#718078] mt-0.5 leading-relaxed">
                        {notif.body}
                      </p>
                      <p className="text-[11px] text-[#718078]/80 mt-1 tabular-nums">
                        {getRelativeBnTime(notif.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile PWA Install Action (only renders when installable / iOS) */}
      <div className="sm:hidden flex items-center justify-between gap-2 empty:hidden">
        <PWAInstallButton compact />
      </div>

      {/* Desktop 2-Column Hero Split: Campus Visual Banner + Primary Search Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Ride Search Card */}
        <section
          className="lg:col-span-7 glass-surface rounded-3xl p-5 sm:p-6 space-y-5"
          aria-label="রাইড খুঁজুন ও ভাড়া হিসাব"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#17231E]">
                আপনার যাত্রা পরিকল্পনা করুন
              </h2>
              <p className="text-xs text-[#718078] mt-0.5">
                একই পথে, একসাথে। ভাড়া স্বয়ংক্রিয়ভাবে হিসাব হবে।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#087F5B] hover:text-[#075B45] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="h-4 w-4" />
              ম্যাপে দেখুন
            </button>
          </div>

          {/* Pickup / Swap / Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-start">
            <LocationSelect
              id="home-pickup"
              label="কোথা থেকে যাবেন?"
              placeholder="শুরুর স্থান নির্বাচন করুন"
              locations={locations}
              selectedId={routePreview.fromId}
              isCustom={routePreview.fromIsCustom}
              customName={routePreview.fromCustomName}
              referenceLocationId={routePreview.fromRefId}
              onChange={(next) =>
                setRoutePreview({
                  ...routePreview,
                  fromId: next.selectedId,
                  fromIsCustom: next.isCustom,
                  fromCustomName: next.customName,
                  fromRefId: next.referenceLocationId,
                })
              }
            />

            <div className="flex sm:pt-7 justify-center">
              <button
                type="button"
                onClick={handleSwap}
                className="h-11 w-11 rounded-full border border-[#E1EBE5] bg-white text-[#087F5B] flex items-center justify-center hover:bg-[#E8F5EF] transition-all active:scale-95 cursor-pointer shadow-xs"
                aria-label="শুরু ও গন্তব্য অদলবদল করুন"
              >
                <ArrowLeftRight className="h-4 w-4 rotate-90 sm:rotate-0" />
              </button>
            </div>

            <LocationSelect
              id="home-destination"
              label="কোথায় যাবেন?"
              placeholder="গন্তব্য স্থান নির্বাচন করুন"
              locations={locations}
              selectedId={routePreview.toId}
              isCustom={routePreview.toIsCustom}
              customName={routePreview.toCustomName}
              referenceLocationId={routePreview.toRefId}
              onChange={(next) =>
                setRoutePreview({
                  ...routePreview,
                  toId: next.selectedId,
                  toIsCustom: next.isCustom,
                  toCustomName: next.customName,
                  toRefId: next.referenceLocationId,
                })
              }
            />
          </div>

          {/* Vehicle, Passengers & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Vehicle Selector */}
            <div>
              <span className="block text-xs font-medium text-[#718078] mb-1.5">
                যানবাহন
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#E8F5EF]/80 border border-[#E1EBE5]">
                {VEHICLE_OPTIONS.map((opt) => {
                  const active = vehicle === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setVehicle(opt.value)}
                      className={`min-h-[40px] rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#075B45] shadow-xs font-semibold'
                          : 'text-[#718078] hover:text-[#17231E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Passenger Count (1-5) */}
            <div>
              <span className="block text-xs font-medium text-[#718078] mb-1.5">
                মোট যাত্রী (১–৫)
              </span>
              <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#E8F5EF]/80 border border-[#E1EBE5]">
                {[1, 2, 3, 4, 5].map((count) => {
                  const active = passengerCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setPassengerCount(count)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                        active
                          ? 'bg-[#087F5B] text-white shadow-xs'
                          : 'text-[#718078] hover:text-[#17231E]'
                      }`}
                    >
                      {toBnDigits(count)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Departure Time */}
            <div>
              <label
                htmlFor="home-departure-time"
                className="block text-xs font-medium text-[#718078] mb-1.5"
              >
                ছাড়ার সময়
              </label>
              <div className="relative">
                <input
                  id="home-departure-time"
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full min-h-[48px] rounded-xl border border-[#E1EBE5] bg-white px-3.5 text-sm font-medium text-[#17231E] tabular-nums focus:border-[#087F5B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Live Full Fare Breakdown */}
          <FareBreakdownCard result={fareResult} />

          {/* Primary Search CTA */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleSearchRiders}
              className="flex-1 min-h-[50px] rounded-xl bg-[#087F5B] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#075B45] active:scale-[0.99] transition-all shadow-sm cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>রাইডার খুঁজুন</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className="sm:w-auto min-h-[50px] px-5 rounded-xl border border-[#E1EBE5] bg-white text-[#075B45] font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#E8F5EF] transition-colors cursor-pointer"
            >
              <MapPin className="h-4 w-4 shrink-0" />
              <span>ম্যাপে রুট দেখুন</span>
            </button>
          </div>
        </section>

        {/* Campus Visual Context Card */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          <div className="relative overflow-hidden rounded-3xl border border-[#E1EBE5] bg-[#075B45] aspect-[16/10] lg:aspect-[4/3] shadow-sm">
            {!bannerError ? (
              <img
                src="/src/assets/images/cu_campus_banner_1797611726712.jpg"
                alt="চট্টগ্রাম বিশ্ববিদ্যালয়ের সবুজ ক্যাম্পাস সড়ক"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#087F5B] to-[#075B45]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#17231E]/80 via-[#17231E]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
              <p className="text-xs text-[#E8F5EF]/90">
                চট্টগ্রাম বিশ্ববিদ্যালয় ক্যাম্পাস
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold leading-snug text-balance">
                একই পথে, একসাথে।
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-white/85 leading-relaxed">
                চাকসু নির্ধারিত রিকশা ভাড়া তালিকা ও যাচাইকৃত GPS পয়েন্টের ভিত্তিতে স্বচ্ছ খরচ ভাগাভাগি।
              </p>
            </div>
          </div>

          {/* Quick Campus Stats Summary (Clean hairline separation) */}
          <div className="glass-surface rounded-3xl p-5">
            <h3 className="text-sm font-semibold text-[#17231E] pb-3 border-b border-[#E1EBE5]">
              এক নজরে সহযাত্রী
            </h3>
            <div className="grid grid-cols-3 gap-4 pt-3.5 text-center sm:text-left">
              <div>
                <p className="text-xl font-bold text-[#075B45] tabular-nums">
                  {toBnDigits(rides.length)}
                </p>
                <p className="text-xs text-[#718078] mt-0.5">সক্রিয় রাইড</p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#17231E] tabular-nums">
                  {toBnDigits(locations.filter((l) => l.verified).length)}
                </p>
                <p className="text-xs text-[#718078] mt-0.5">যাচাইকৃত স্থান</p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#17231E] tabular-nums">
                  {toBnDigits(officialFares.length)}
                </p>
                <p className="text-xs text-[#718078] mt-0.5">অফিসিয়াল রুট</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Available Rides List */}
      <section id="available-rides-section" className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#17231E]">
              উপলব্ধ রাইডসমূহ
            </h2>
            <p className="text-xs text-[#718078] mt-0.5">
              {hasSearchedFilter
                ? `${getVehicleLabel(vehicle)} · ${fromDisplayName} বা ${toDisplayName} সংশ্লিষ্ট ফলাফল (${toBnDigits(filteredRides.length)}টি)`
                : `সকল সক্রিয় ক্যাম্পাস রাইড (${toBnDigits(filteredRides.length)}টি)`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {hasSearchedFilter && (
              <button
                type="button"
                onClick={() => setHasSearchedFilter(false)}
                className="text-xs font-medium text-[#087F5B] hover:text-[#075B45] cursor-pointer"
              >
                সব রাইড দেখুন
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('board')}
              className="text-xs font-medium text-[#17231E] hover:text-[#087F5B] cursor-pointer"
            >
              রাইড বোর্ডে যান →
            </button>
          </div>
        </div>

        {filteredRides.length === 0 ? (
          <div className="glass-surface rounded-3xl p-8 text-center">
            <p className="text-base font-semibold text-[#17231E]">
              এই রুটে এখনো কোনো সক্রিয় রাইড নেই
            </p>
            <p className="mt-1.5 text-sm text-[#718078]">
              অন্য যানবাহন নির্বাচন করুন অথবা রাইড বোর্ডে নিজের রাইড পোস্ট করুন।
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setHasSearchedFilter(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#E1EBE5] bg-white text-sm font-medium text-[#17231E] hover:bg-[#E8F5EF] cursor-pointer"
              >
                সব রাইড দেখুন
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('board')}
                className="min-h-[44px] px-4 rounded-xl bg-[#087F5B] text-sm font-medium text-white hover:bg-[#075B45] cursor-pointer"
              >
                নতুন রাইড পোস্ট করুন
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRides.map((ride) => {
              const isOwner = user?.id === ride.ownerId;
              const isRequested = user ? ride.pendingRequestIds.includes(user.id) : false;
              const isParticipant = user ? ride.participantIds.includes(user.id) : false;
              const isLoading = joiningRideId === ride.id;

              return (
                <article
                  key={ride.id}
                  className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
                >
                  <div>
                    {/* Quiet unboxed metadata line */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#718078]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-semibold text-[#075B45]">
                          {getVehicleLabel(ride.vehicle)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ride.postType === 'bike_pillion' ? 'বাইক পিলিয়ন' : 'রাইড শেয়ার'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5" />
                        {ride.departureLabel}
                      </span>
                    </div>

                    {/* Route Title */}
                    <h3 className="mt-2 text-base font-semibold text-[#17231E] leading-snug">
                      {ride.fromName} → {ride.toName}
                    </h3>

                    {/* Owner Info */}
                    <p className="mt-1 text-xs text-[#718078] flex items-center gap-1.5 flex-wrap">
                      <span className="font-medium text-[#17231E]">{ride.ownerName}</span>
                      {ride.ownerVerified && (
                        <ShieldCheck
                          className="h-3.5 w-3.5 text-[#087F5B] shrink-0"
                          aria-label="যাচাইকৃত শিক্ষার্থী"
                        />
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
                      <p className="mt-2.5 text-xs text-[#17231E]/85 leading-relaxed">
                        {ride.note}
                      </p>
                    )}
                  </div>

                  {/* Fare & Action Footer */}
                  <div className="pt-3.5 border-t border-[#E1EBE5] flex items-center justify-between gap-4">
                    <div className="tabular-nums">
                      <div className="text-base font-bold text-[#075B45]">
                        {ride.perPersonFare !== null
                          ? `${formatPerPersonBdt(ride.perPersonFare)} / জন`
                          : 'ভাড়া আলোচনা সাপেক্ষে'}
                      </div>
                      <div className="text-xs text-[#718078]">
                        মোট {ride.totalFare !== null ? formatBdt(ride.totalFare) : '—'}
                        {ride.isOfficialFare && ' · অফিসিয়াল'}
                      </div>
                    </div>

                    {isOwner ? (
                      <span className="text-xs font-medium text-[#718078] whitespace-nowrap">
                        আপনার পোস্ট
                      </span>
                    ) : isRequested ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#075B45] whitespace-nowrap">
                        <Check className="h-4 w-4" />
                        অনুরোধ পাঠানো হয়েছে
                      </span>
                    ) : isParticipant ? (
                      <button
                        type="button"
                        onClick={() => setActiveTab('chat')}
                        className="min-h-[42px] px-4 rounded-xl bg-[#E8F5EF] text-[#075B45] text-xs font-semibold whitespace-nowrap cursor-pointer hover:bg-[#d8efe4]"
                      >
                        চ্যাটে যান
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => void handleJoin(ride.id)}
                        className="min-h-[42px] px-4 rounded-xl bg-[#087F5B] text-white text-xs font-semibold hover:bg-[#075B45] disabled:opacity-60 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        <span>{isLoading ? 'পাঠানো হচ্ছে...' : 'যোগ দিতে অনুরোধ করুন'}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
