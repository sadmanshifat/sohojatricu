import { Info, Route, ShieldCheck } from 'lucide-react';
import type { FareCalculationResult } from '../types';
import {
  formatBdt,
  formatKm,
  formatPerPersonBdt,
  toBnDigits,
} from '../utils/bengali';

interface FareBreakdownCardProps {
  result: FareCalculationResult;
  compact?: boolean;
}

export function FareBreakdownCard({ result, compact = false }: FareBreakdownCardProps) {
  const hasFare = result.baseFare !== null && result.totalFare !== null && result.perPersonFare !== null;

  return (
    <div
      className={`rounded-2xl border border-[#E1EBE5] bg-[#F8FBF9]/90 ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      {/* Distance Readout Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#E1EBE5]">
        <div className="flex items-center gap-2 text-xs text-[#718078]">
          <Route className="h-4 w-4 text-[#087F5B] shrink-0" />
          <span>সরলরৈখিক দূরত্ব</span>
          <span className="font-semibold text-[#17231E] tabular-nums">
            {formatKm(result.straightLineKm)}
          </span>
          <span aria-hidden="true">·</span>
          <span>সড়ক দূরত্ব (×১.৩)</span>
          <span className="font-semibold text-[#17231E] tabular-nums">
            {formatKm(result.roadDistanceKm)}
          </span>
        </div>

        <span
          className={`text-xs font-medium flex items-center gap-1 ${
            result.isOfficial ? 'text-[#075B45]' : 'text-[#8A5A00]'
          }`}
        >
          {result.isOfficial ? (
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Info className="h-3.5 w-3.5 shrink-0" />
          )}
          {result.isOfficial ? 'অফিসিয়াল তালিকা' : 'আনুমানিক হিসাব'}
        </span>
      </div>

      {hasFare ? (
        <>
          {/* Highlighted Total & Per-Person Strip */}
          <div className="py-4 flex items-end justify-between gap-4 border-b border-[#E1EBE5]">
            <div>
              <p className="text-xs text-[#718078]">জনপ্রতি ভাড়া</p>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#075B45] tabular-nums leading-tight mt-0.5">
                {formatPerPersonBdt(result.perPersonFare!)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#718078]">মোট ভাড়া</p>
              <p className="text-xl sm:text-2xl font-semibold text-[#17231E] tabular-nums leading-tight mt-0.5">
                {formatBdt(result.totalFare!)}
              </p>
            </div>
          </div>

          {/* All 6 Required Line Items */}
          <dl className="pt-3.5 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-[#718078]">মূল ভাড়া</dt>
              <dd className="font-semibold text-[#17231E] tabular-nums mt-0.5">
                {formatBdt(result.baseFare!)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#718078]">মোট যাত্রী</dt>
              <dd className="font-semibold text-[#17231E] tabular-nums mt-0.5">
                {toBnDigits(result.passengerCount)} জন
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#718078]">অতিরিক্ত যাত্রী</dt>
              <dd className="font-semibold text-[#17231E] tabular-nums mt-0.5">
                {toBnDigits(result.additionalPassengers)} জন
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#718078]">অতিরিক্ত ভাড়া</dt>
              <dd className="font-semibold text-[#17231E] tabular-nums mt-0.5">
                {formatBdt(result.extraFare)}
                {result.additionalPassengers > 0 && (
                  <span className="text-xs font-normal text-[#718078] ml-1">
                    (+{formatBdt(result.extraRatePerPassenger)}/জন)
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#718078]">মোট ভাড়া</dt>
              <dd className="font-semibold text-[#17231E] tabular-nums mt-0.5">
                {formatBdt(result.totalFare!)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#718078]">জনপ্রতি ভাড়া</dt>
              <dd className="font-semibold text-[#075B45] tabular-nums mt-0.5">
                {formatPerPersonBdt(result.perPersonFare!)}
              </dd>
            </div>
          </dl>

          {/* Rule Clarification Line */}
          <p className="mt-3 text-xs text-[#718078] leading-relaxed">
            নিয়ম: প্রথম ২ জন যাত্রীতে অতিরিক্ত ভাড়া নেই। ৩য় যাত্রী থেকে মূল ভাড়া ৳২৫ বা কম হলে +৳৫/জন এবং ৳২৫-এর বেশি হলে +৳১০/জন।
          </p>
        </>
      ) : (
        <div className="py-5 text-sm text-[#718078] leading-relaxed">
          {result.warningMessage || result.sourceLabel}
        </div>
      )}

      {/* Source / Disclaimer Footer */}
      <p
        className={`mt-3 pt-3 border-t border-[#E1EBE5] text-xs leading-relaxed ${
          result.isOfficial ? 'text-[#075B45] font-medium' : 'text-[#8A5A00]'
        }`}
      >
        {result.sourceLabel}
        {result.usesReferencePoint && result.warningMessage && hasFare && (
          <span className="block mt-1 font-normal text-[#718078]">
            {result.warningMessage}
          </span>
        )}
      </p>
    </div>
  );
}
