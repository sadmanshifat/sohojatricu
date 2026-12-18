import { Navigation } from 'lucide-react';

interface RadarSearchOverlayProps {
  fromName: string;
  toName: string;
}

export function RadarSearchOverlay({ fromName, toName }: RadarSearchOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17231E]/35 backdrop-blur-sm p-4"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-xs rounded-3xl glass-surface p-8 flex flex-col items-center text-center shadow-2xl">
        <div className="relative h-28 w-28 flex items-center justify-center mb-5">
          {/* Concentric Expanding Rings */}
          <span className="absolute h-24 w-24 rounded-full border border-[#087F5B]/45 animate-radar-ring-1" />
          <span className="absolute h-24 w-24 rounded-full border border-[#087F5B]/35 animate-radar-ring-2" />
          {/* Static Outer Track */}
          <span className="absolute h-24 w-24 rounded-full border border-[#E1EBE5]" />
          <span className="absolute h-14 w-14 rounded-full border border-[#E1EBE5]" />
          {/* Rotating Sweep Wedge */}
          <span
            className="absolute h-24 w-24 rounded-full animate-radar-sweep"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(8,127,91,0.22) 0deg, rgba(8,127,91,0.02) 70deg, transparent 85deg)',
            }}
          />
          {/* Center Marker */}
          <span className="relative z-10 h-11 w-11 rounded-full bg-[#087F5B] text-white flex items-center justify-center shadow-md">
            <Navigation className="h-5 w-5" />
          </span>
        </div>

        <h3 className="text-base font-semibold text-[#17231E]">
          সহযাত্রী খোঁজা হচ্ছে...
        </h3>
        <p className="mt-1.5 text-xs text-[#718078] leading-relaxed">
          {fromName} → {toName} রুটে আপনার কাছাকাছি সক্রিয় রাইড মেলানো হচ্ছে।
        </p>
      </div>
    </div>
  );
}
