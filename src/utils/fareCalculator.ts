import type {
  CampusLocation,
  EstimatedRateConfig,
  FareCalculationResult,
  OfficialFareEntry,
  VehicleType,
} from '../types';
import { hasVerifiedCoords } from '../data/locations';

export const OFFICIAL_SOURCE_LABEL =
  'উৎস: চাকসু ও হল সংসদ-২০২৫-এর নির্ধারিত ক্যাম্পাস রিকশা ভাড়ার তালিকা';

export const ESTIMATED_SOURCE_LABEL =
  'আনুমানিক ভাড়া — অফিসিয়াল তালিকায় এই রুটের ভাড়া পাওয়া যায়নি।';

export const DEFAULT_ESTIMATED_RATES: EstimatedRateConfig = {
  rickshaw: { minFare: 10, perKm: 25 },
  cng: { minFare: 30, perKm: 45 },
  bike: { minFare: 20, perKm: 30 },
  lowThreshold: 25,
  lowExtraPerPassenger: 5,
  highExtraPerPassenger: 10,
  roadMultiplier: 1.3,
};

/**
 * Haversine straight-line distance in kilometers between two GPS coordinates.
 */
export function calculateHaversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth radius in km
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Round amount to nearest 5 BDT.
 */
export function roundToNearest5(value: number): number {
  return Math.round(value / 5) * 5;
}

/**
 * Core passenger surcharge calculation rule (Single Source of Truth):
 * - First 2 passengers: total fare equals base fare (no extra charge for 2nd passenger).
 * - Extra charge starts ONLY from the 3rd passenger onward:
 *   - If Base Fare <= 25 BDT: +5 BDT per additional passenger
 *   - If Base Fare > 25 BDT: +10 BDT per additional passenger
 *
 * Verified examples:
 * - Base 25: 1=25, 2=25, 3=30, 4=35, 5=40
 * - Base 30: 1=30, 2=30, 3=40, 4=50, 5=60
 */
export function applyPassengerFareRule(
  baseFare: number,
  passengerCount: number,
  config: EstimatedRateConfig = DEFAULT_ESTIMATED_RATES,
): {
  baseFare: number;
  passengerCount: number;
  additionalPassengers: number;
  extraRatePerPassenger: number;
  extraFare: number;
  totalFare: number;
  perPersonFare: number;
} {
  const safeCount = Math.max(1, Math.min(5, Math.round(passengerCount)));
  const additionalPassengers = Math.max(0, safeCount - 2);
  const extraRatePerPassenger =
    baseFare <= config.lowThreshold
      ? config.lowExtraPerPassenger
      : config.highExtraPerPassenger;
  const extraFare = additionalPassengers * extraRatePerPassenger;
  const totalFare = baseFare + extraFare;
  const perPersonFare = totalFare / safeCount;

  return {
    baseFare,
    passengerCount: safeCount,
    additionalPassengers,
    extraRatePerPassenger,
    extraFare,
    totalFare,
    perPersonFare,
  };
}

export interface CalculateRouteFareParams {
  fromLocation: CampusLocation | null;
  toLocation: CampusLocation | null;
  fromCustomName?: string;
  toCustomName?: string;
  fromReferenceLocation?: CampusLocation | null;
  toReferenceLocation?: CampusLocation | null;
  vehicle: VehicleType;
  passengerCount: number;
  officialFares: OfficialFareEntry[];
  rateConfig?: EstimatedRateConfig;
}

/**
 * Full directional fare and distance calculation utility.
 * Checks official directional table first (for rickshaw only, exact from -> to direction),
 * then falls back to Haversine x 1.3 road distance estimate when verified coordinates exist.
 */
export function calculateRouteFare({
  fromLocation,
  toLocation,
  fromCustomName,
  toCustomName,
  fromReferenceLocation,
  toReferenceLocation,
  vehicle,
  passengerCount,
  officialFares,
  rateConfig = DEFAULT_ESTIMATED_RATES,
}: CalculateRouteFareParams): FareCalculationResult {
  const safePassengerCount = Math.max(1, Math.min(5, Math.round(passengerCount)));

  const fromIsCustom = Boolean(fromCustomName?.trim());
  const toIsCustom = Boolean(toCustomName?.trim());
  const usesReferencePoint = fromIsCustom || toIsCustom;

  // Determine effective coordinates strictly from verified locations (or verified reference locations)
  const effectiveFrom = fromIsCustom ? fromReferenceLocation ?? null : fromLocation;
  const effectiveTo = toIsCustom ? toReferenceLocation ?? null : toLocation;

  let straightLineKm: number | null = null;
  let roadDistanceKm: number | null = null;

  if (
    hasVerifiedCoords(effectiveFrom) &&
    hasVerifiedCoords(effectiveTo) &&
    effectiveFrom.id !== effectiveTo.id
  ) {
    straightLineKm = calculateHaversineKm(
      effectiveFrom.lat,
      effectiveFrom.lng,
      effectiveTo.lat,
      effectiveTo.lng,
    );
    roadDistanceKm = straightLineKm * rateConfig.roadMultiplier;
  }

  // 1. Check strict directional official rickshaw fare (only when neither side is a custom free-text place)
  if (
    vehicle === 'rickshaw' &&
    !fromIsCustom &&
    !toIsCustom &&
    fromLocation &&
    toLocation &&
    fromLocation.id !== toLocation.id
  ) {
    const officialMatch = officialFares.find(
      (entry) => entry.fromId === fromLocation.id && entry.toId === toLocation.id,
    );

    if (officialMatch) {
      const rule = applyPassengerFareRule(
        officialMatch.baseFare,
        safePassengerCount,
        rateConfig,
      );
      return {
        vehicle,
        ...rule,
        isOfficial: true,
        isEstimated: false,
        usesReferencePoint: false,
        sourceLabel: OFFICIAL_SOURCE_LABEL,
        straightLineKm,
        roadDistanceKm,
      };
    }
  }

  // 2. Fallback to estimated fare using Haversine * 1.3 road distance
  if (roadDistanceKm !== null) {
    const vehicleRate = rateConfig[vehicle];
    const rawEstimate = Math.max(
      vehicleRate.minFare,
      vehicleRate.minFare + roadDistanceKm * vehicleRate.perKm,
    );
    const estimatedBase = Math.max(vehicleRate.minFare, roundToNearest5(rawEstimate));
    const rule = applyPassengerFareRule(estimatedBase, safePassengerCount, rateConfig);

    return {
      vehicle,
      ...rule,
      isOfficial: false,
      isEstimated: true,
      usesReferencePoint,
      sourceLabel: ESTIMATED_SOURCE_LABEL,
      straightLineKm,
      roadDistanceKm,
      warningMessage: usesReferencePoint
        ? 'কাস্টম স্থানের নিজস্ব GPS নেই; নির্বাচিত নিকটবর্তী ক্যাম্পাস রেফারেন্স পয়েন্টের ভিত্তিতে আনুমানিক দূরত্ব ও ভাড়া দেখানো হয়েছে।'
        : undefined,
    };
  }

  // 3. Same location selected
  if (effectiveFrom && effectiveTo && effectiveFrom.id === effectiveTo.id && !usesReferencePoint) {
    return {
      vehicle,
      passengerCount: safePassengerCount,
      baseFare: null,
      additionalPassengers: Math.max(0, safePassengerCount - 2),
      extraRatePerPassenger: 0,
      extraFare: 0,
      totalFare: null,
      perPersonFare: null,
      isOfficial: false,
      isEstimated: false,
      usesReferencePoint: false,
      sourceLabel: 'অনুগ্রহ করে ভিন্ন শুরু ও গন্তব্য স্থান নির্বাচন করুন।',
      straightLineKm: null,
      roadDistanceKm: null,
    };
  }

  // 4. Cannot compute fare because official route doesn't exist AND at least one point lacks verified GPS
  const missingCoordWarning =
    vehicle === 'rickshaw'
      ? 'এই দিকমুখী রুটটি অফিসিয়াল তালিকায় নেই এবং অন্তত একটি স্থানের যাচাইকৃত GPS স্থানাঙ্ক নেই। তাই অনুমানিক ভাড়া দেখানো যাচ্ছে না।'
      : 'অন্তত একটি স্থানের যাচাইকৃত GPS স্থানাঙ্ক নেই, তাই দূরত্বভিত্তিক আনুমানিক ভাড়া হিসাব করা যাচ্ছে না।';

  return {
    vehicle,
    passengerCount: safePassengerCount,
    baseFare: null,
    additionalPassengers: Math.max(0, safePassengerCount - 2),
    extraRatePerPassenger: 0,
    extraFare: 0,
    totalFare: null,
    perPersonFare: null,
    isOfficial: false,
    isEstimated: true,
    usesReferencePoint,
    sourceLabel: ESTIMATED_SOURCE_LABEL,
    straightLineKm: null,
    roadDistanceKm: null,
    warningMessage: missingCoordWarning,
  };
}
