import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, MapPin, PencilLine, Search, X } from 'lucide-react';
import type { CampusLocation, LocationCategory } from '../types';
import { CATEGORY_LABELS, hasVerifiedCoords } from '../data/locations';
import { normalizeBnText } from '../utils/bengali';

const CATEGORY_ORDER: LocationCategory[] = [
  'landmark',
  'faculty',
  'jhupri',
  'male_hall',
  'female_hall',
  'official_route',
];

interface LocationSelectProps {
  label: string;
  placeholder: string;
  locations: CampusLocation[];
  selectedId: string;
  isCustom: boolean;
  customName: string;
  referenceLocationId: string;
  onChange: (next: {
    selectedId: string;
    isCustom: boolean;
    customName: string;
    referenceLocationId: string;
  }) => void;
  allowCustom?: boolean;
  id?: string;
}

export function LocationSelect({
  label,
  placeholder,
  locations,
  selectedId,
  isCustom,
  customName,
  referenceLocationId,
  onChange,
  allowCustom = true,
  id,
}: LocationSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedId) ?? null,
    [locations, selectedId],
  );

  const verifiedLocations = useMemo(
    () => locations.filter((l) => hasVerifiedCoords(l)),
    [locations],
  );

  const selectedRefLocation = useMemo(
    () => verifiedLocations.find((l) => l.id === referenceLocationId) ?? null,
    [verifiedLocations, referenceLocationId],
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEsc);
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const groupedFiltered = useMemo(() => {
    const normQuery = normalizeBnText(query);
    const filtered = normQuery
      ? locations.filter((loc) => {
          const nameMatch = normalizeBnText(loc.name).includes(normQuery);
          const aliasMatch = (loc.aliases ?? []).some((a) =>
            normalizeBnText(a).includes(normQuery),
          );
          return nameMatch || aliasMatch;
        })
      : locations;

    return CATEGORY_ORDER.map((category) => ({
      category,
      title: CATEGORY_LABELS[category],
      items: filtered.filter((l) => l.category === category),
    })).filter((g) => g.items.length > 0);
  }, [locations, query]);

  const displayText = isCustom
    ? customName.trim()
      ? customName
      : 'কাস্টম স্থান লিখুন...'
    : selectedLocation
      ? selectedLocation.name
      : placeholder;

  return (
    <div ref={wrapperRef} className="relative">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-[#718078] mb-1.5"
      >
        {label}
      </label>

      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border bg-white/95 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          open
            ? 'border-[#087F5B] ring-2 ring-[#087F5B]/15'
            : 'border-[#E1EBE5] hover:border-[#087F5B]/50'
        }`}
        aria-expanded={open}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {isCustom ? (
            <PencilLine className="h-4 w-4 shrink-0 text-[#087F5B]" />
          ) : (
            <MapPin
              className={`h-4 w-4 shrink-0 ${
                selectedLocation ? 'text-[#087F5B]' : 'text-[#718078]'
              }`}
            />
          )}
          <span
            className={`truncate text-sm font-medium ${
              selectedLocation || (isCustom && customName.trim())
                ? 'text-[#17231E]'
                : 'text-[#718078]'
            }`}
          >
            {displayText}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#718078] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Subtle unboxed verification line */}
      {!isCustom && selectedLocation && !selectedLocation.verified && (
        <p className="mt-1 text-xs text-[#8A5A00]">
          এই স্থানের GPS স্থানাঙ্ক এখনো যাচাই হয়নি — অফিসিয়াল তালিকা থাকলে ভাড়া দেখাবে।
        </p>
      )}

      {/* Custom Place Inline Input + Reference Point */}
      {isCustom && (
        <div className="mt-2.5 space-y-2.5 rounded-xl bg-[#F8FBF9] p-3 border border-[#E1EBE5]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#075B45]">
              কাস্টম স্থান (নিজস্ব GPS নেই)
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  selectedId: verifiedLocations[0]?.id ?? 'zero_point',
                  isCustom: false,
                  customName: '',
                  referenceLocationId: verifiedLocations[0]?.id ?? 'zero_point',
                })
              }
              className="text-xs text-[#718078] hover:text-[#17231E] cursor-pointer"
            >
              তালিকায় ফিরুন
            </button>
          </div>
          <input
            type="text"
            value={customName}
            onChange={(e) =>
              onChange({
                selectedId: '',
                isCustom: true,
                customName: e.target.value,
                referenceLocationId,
              })
            }
            placeholder="যেমন: শাহ আমানত হলের পেছনের গলি"
            className="w-full min-h-[42px] rounded-lg border border-[#E1EBE5] bg-white px-3 text-sm text-[#17231E] placeholder:text-[#718078]/75 focus:border-[#087F5B] focus:outline-none"
          />
          <div>
            <label className="block text-xs text-[#718078] mb-1">
              নিকটবর্তী পরিচিত ক্যাম্পাস রেফারেন্স স্থান
            </label>
            <select
              value={referenceLocationId}
              onChange={(e) =>
                onChange({
                  selectedId: '',
                  isCustom: true,
                  customName,
                  referenceLocationId: e.target.value,
                })
              }
              className="w-full min-h-[42px] rounded-lg border border-[#E1EBE5] bg-white px-3 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
            >
              {verifiedLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
            {selectedRefLocation && (
              <p className="mt-1 text-[11px] text-[#718078]">
                ম্যাপ ও আনুমানিক দূরত্বের জন্য "{selectedRefLocation.name}" রেফারেন্স হিসেবে ব্যবহৃত হবে।
              </p>
            )}
          </div>
        </div>
      )}

      {/* Searchable Dropdown Panel */}
      {open && (
        <div className="absolute left-0 right-0 mt-2 z-50 rounded-2xl border border-[#E1EBE5] bg-white shadow-2xl overflow-hidden">
          <div className="p-2.5 border-b border-[#E1EBE5] flex items-center gap-2">
            <Search className="h-4 w-4 text-[#718078] shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="স্থানের নাম খুঁজুন..."
              className="w-full text-sm text-[#17231E] placeholder:text-[#718078] focus:outline-none bg-transparent"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 text-[#718078] hover:text-[#17231E]"
                aria-label="মুছুন"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto overscroll-contain p-1.5">
            {allowCustom && (
              <button
                type="button"
                onClick={() => {
                  onChange({
                    selectedId: '',
                    isCustom: true,
                    customName: query.trim(),
                    referenceLocationId: referenceLocationId || verifiedLocations[0]?.id || 'zero_point',
                  });
                  setOpen(false);
                  setQuery('');
                }}
                className="w-full px-3 py-2.5 rounded-xl text-left flex items-center gap-2.5 text-sm font-medium text-[#075B45] bg-[#E8F5EF]/70 hover:bg-[#E8F5EF] transition-colors mb-1.5 cursor-pointer"
              >
                <PencilLine className="h-4 w-4 shrink-0" />
                <span>✎ নিজে লিখব (তালিকায় নেই)</span>
              </button>
            )}

            {groupedFiltered.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-[#718078]">
                কোনো স্থান পাওয়া যায়নি। উপরের "নিজে লিখব" অপশন ব্যবহার করুন।
              </div>
            ) : (
              groupedFiltered.map((group) => (
                <div key={group.category} className="mb-2 last:mb-0">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-[#718078]">
                    {group.title}
                  </div>
                  {group.items.map((loc) => {
                    const isSelected = !isCustom && loc.id === selectedId;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => {
                          onChange({
                            selectedId: loc.id,
                            isCustom: false,
                            customName: '',
                            referenceLocationId: loc.verified
                              ? loc.id
                              : referenceLocationId || 'zero_point',
                          });
                          setOpen(false);
                          setQuery('');
                        }}
                        className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#E8F5EF] text-[#075B45] font-semibold'
                            : 'text-[#17231E] hover:bg-[#F8FBF9]'
                        }`}
                      >
                        <span className="truncate">{loc.name}</span>
                        <span
                          className={`text-[11px] whitespace-nowrap shrink-0 ${
                            loc.verified ? 'text-[#087F5B]' : 'text-[#8A5A00]'
                          }`}
                        >
                          {loc.verified ? 'যাচাইকৃত GPS' : 'GPS নেই'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
