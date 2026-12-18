import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Crosshair,
  Eye,
  EyeOff,
  Lock,
  Navigation,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CU_MAP_CENTER, hasVerifiedCoords } from '../data/locations';
import { calculateHaversineKm } from '../utils/fareCalculator';
import { formatKm, toBnDigits } from '../utils/bengali';
import { LocationSelect } from '../components/LocationSelect';

function createPinIcon(color: string, label: string) {
  return L.divIcon({
    className: 'cu-marker-pin',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-92%);">
      <div style="background:${color};color:#fff;font-size:11px;font-weight:600;padding:3px 8px;border-radius:10px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.2);font-family:'Hind Siliguri',sans-serif;border:1.5px solid #fff;">${label}</div>
      <div style="width:12px;height:12px;border-radius:9999px;background:${color};border:2.5px solid #fff;margin-top:2px;box-shadow:0 2px 6px rgba(0,0,0,0.25);"></div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function MapPage() {
  const { locations, routePreview, setRoutePreview, showToast } = useApp();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [showAllLandmarks, setShowAllLandmarks] = useState(true);
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'active' | 'error'>('idle');
  const [geoError, setGeoError] = useState<string>('');
  const [manualFallbackId, setManualFallbackId] = useState<string>('');

  const verifiedLocations = useMemo(
    () => locations.filter((l) => hasVerifiedCoords(l)),
    [locations],
  );

  const fromLoc = useMemo(
    () => (routePreview.fromIsCustom ? null : locations.find((l) => l.id === routePreview.fromId) ?? null),
    [locations, routePreview.fromId, routePreview.fromIsCustom],
  );

  const toLoc = useMemo(
    () => (routePreview.toIsCustom ? null : locations.find((l) => l.id === routePreview.toId) ?? null),
    [locations, routePreview.toId, routePreview.toIsCustom],
  );

  const fromVerified = hasVerifiedCoords(fromLoc);
  const toVerified = hasVerifiedCoords(toLoc);

  const routeDistanceKm = useMemo(() => {
    if (!fromVerified || !toVerified || fromLoc.id === toLoc.id) return null;
    return calculateHaversineKm(fromLoc.lat, fromLoc.lng, toLoc.lat, toLoc.lng);
  }, [fromLoc, toLoc, fromVerified, toVerified]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: CU_MAP_CENTER,
      zoom: 15,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Re-render markers and route line when state changes
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Subtle dots for all verified campus locations
    if (showAllLandmarks) {
      verifiedLocations.forEach((loc) => {
        if (loc.id === fromLoc?.id || loc.id === toLoc?.id) return;
        const marker = L.circleMarker([loc.lat, loc.lng], {
          radius: 5,
          color: '#075B45',
          weight: 1.5,
          fillColor: '#FFFFFF',
          fillOpacity: 0.95,
        });
        marker.bindPopup(
          `<div style="font-size:13px;line-height:1.4"><strong>${loc.name}</strong><br/><span style="color:#087F5B;font-size:11px;">যাচাইকৃত GPS অবস্থান</span></div>`,
        );
        marker.addTo(group);
      });
    }

    const fitPoints: L.LatLngExpression[] = [];

    // Plot Pickup ONLY when verified
    if (fromVerified && fromLoc) {
      const m = L.marker([fromLoc.lat, fromLoc.lng], {
        icon: createPinIcon('#087F5B', `শুরু: ${fromLoc.name}`),
      }).bindPopup(
        `<div><strong>শুরু: ${fromLoc.name}</strong><br/><span style="font-size:11px;color:#718078;">${fromLoc.lat.toFixed(5)}, ${fromLoc.lng.toFixed(5)}</span></div>`,
      );
      m.addTo(group);
      fitPoints.push([fromLoc.lat, fromLoc.lng]);
    }

    // Plot Destination ONLY when verified
    if (toVerified && toLoc) {
      const m = L.marker([toLoc.lat, toLoc.lng], {
        icon: createPinIcon('#075B45', `গন্তব্য: ${toLoc.name}`),
      }).bindPopup(
        `<div><strong>গন্তব্য: ${toLoc.name}</strong><br/><span style="font-size:11px;color:#718078;">${toLoc.lat.toFixed(5)}, ${toLoc.lng.toFixed(5)}</span></div>`,
      );
      m.addTo(group);
      fitPoints.push([toLoc.lat, toLoc.lng]);
    }

    // Connect verified endpoints
    if (fromVerified && toVerified && fromLoc && toLoc && fromLoc.id !== toLoc.id) {
      L.polyline(
        [
          [fromLoc.lat, fromLoc.lng],
          [toLoc.lat, toLoc.lng],
        ],
        {
          color: '#087F5B',
          weight: 3.5,
          dashArray: '8 8',
          opacity: 0.9,
        },
      ).addTo(group);
    }

    // Plot user's own live location (browser geolocation)
    if (liveCoords) {
      L.circle([liveCoords.lat, liveCoords.lng], {
        radius: Math.max(20, Math.min(liveCoords.accuracy, 200)),
        color: '#2563EB',
        weight: 1,
        fillColor: '#3B82F6',
        fillOpacity: 0.14,
      }).addTo(group);

      L.marker([liveCoords.lat, liveCoords.lng], {
        icon: createPinIcon('#1D4ED8', 'আপনার অবস্থান'),
      })
        .bindPopup('<strong>আপনার বর্তমান লাইভ অবস্থান</strong><br/><span style="font-size:11px;color:#718078;">শুধুমাত্র আপনার ব্রাউজারে প্রদর্শিত হচ্ছে।</span>')
        .addTo(group);

      fitPoints.push([liveCoords.lat, liveCoords.lng]);
    } else if (manualFallbackId) {
      const fallbackLoc = verifiedLocations.find((l) => l.id === manualFallbackId);
      if (fallbackLoc) {
        L.marker([fallbackLoc.lat, fallbackLoc.lng], {
          icon: createPinIcon('#1D4ED8', `ম্যানুয়াল: ${fallbackLoc.name}`),
        }).addTo(group);
        fitPoints.push([fallbackLoc.lat, fallbackLoc.lng]);
      }
    }

    if (fitPoints.length >= 2) {
      map.fitBounds(L.latLngBounds(fitPoints), { padding: [55, 55], maxZoom: 16 });
    } else if (fitPoints.length === 1) {
      map.setView(fitPoints[0], 16);
    }
  }, [verifiedLocations, showAllLandmarks, fromLoc, toLoc, fromVerified, toVerified, liveCoords, manualFallbackId]);

  const handleRequestGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      setGeoError('আপনার ব্রাউজার লোকেশন সেবা সমর্থন করে না। নিচের ম্যানুয়াল তালিকা থেকে স্থান নির্বাচন করুন।');
      return;
    }

    setGeoStatus('loading');
    setGeoError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
        setGeoStatus('active');
        setManualFallbackId('');
        showToast('আপনার বর্তমান অবস্থান ম্যাপে যুক্ত হয়েছে।', 'success');
      },
      (err) => {
        setGeoStatus('error');
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('লোকেশন অনুমতি দেওয়া হয়নি। অনুগ্রহ করে ব্রাউজার সেটিংস থেকে অনুমতি দিন অথবা নিচের ম্যানুয়াল স্থান বেছে নিন।');
        } else {
          setGeoError('বর্তমান অবস্থান নির্ণয় করা যায়নি। ম্যানুয়াল ফলব্যাক ব্যবহার করুন।');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="space-y-5 pb-8 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#087F5B]">OpenStreetMap · চট্টগ্রাম বিশ্ববিদ্যালয়</p>
          <h1 className="text-2xl font-bold text-[#17231E]">লাইভ ক্যাম্পাস ম্যাপ</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAllLandmarks((v) => !v)}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-[#E1EBE5] bg-white text-xs font-medium text-[#17231E] hover:bg-[#E8F5EF] cursor-pointer"
        >
          {showAllLandmarks ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>{showAllLandmarks ? 'সব পিন লুকান' : 'সব যাচাইকৃত পিন দেখান'}</span>
        </button>
      </div>

      {/* Privacy Notice Banner */}
      <div className="rounded-2xl bg-[#E8F5EF]/80 border border-[#E1EBE5] px-4 py-3 flex items-start gap-2.5 text-xs text-[#075B45] leading-relaxed">
        <Lock className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>গোপনীয়তা নিশ্চয়তা:</strong> লাইভ সহযাত্রীর অবস্থান শুধুমাত্র নিশ্চিত হওয়া (Confirmed) রাইডের অংশগ্রহণকারীদের মধ্যে চলমান রাইড চলাকালীন শেয়ার করা হয়।
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Controls Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-surface rounded-3xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-[#17231E]">রুট নির্বাচন</h2>

            <LocationSelect
              id="map-pickup"
              label="শুরুর স্থান"
              placeholder="নির্বাচন করুন"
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

            <LocationSelect
              id="map-dest"
              label="গন্তব্য"
              placeholder="নির্বাচন করুন"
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

            {/* Unverified Endpoint Warnings */}
            {(routePreview.fromIsCustom || (fromLoc && !fromVerified)) && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  শুরুর স্থানের যাচাইকৃত GPS স্থানাঙ্ক নেই, তাই ম্যাপে পিন দেখানো হচ্ছে না।
                </span>
              </div>
            )}

            {(routePreview.toIsCustom || (toLoc && !toVerified)) && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <span>
                  গন্তব্য স্থানের যাচাইকৃত GPS স্থানাঙ্ক নেই, তাই ম্যাপে পিন দেখানো হচ্ছে না।
                </span>
              </div>
            )}

            {routeDistanceKm !== null && (
              <div className="pt-3 border-t border-[#E1EBE5] text-xs text-[#718078] space-y-1 tabular-nums">
                <div className="flex justify-between">
                  <span>সরলরৈখিক দূরত্ব (Haversine)</span>
                  <span className="font-semibold text-[#17231E]">{formatKm(routeDistanceKm)}</span>
                </div>
                <div className="flex justify-between">
                  <span>আনুমানিক সড়ক দূরত্ব (×১.৩)</span>
                  <span className="font-semibold text-[#075B45]">{formatKm(routeDistanceKm * 1.3)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Geolocation & Manual Fallback Card */}
          <div className="glass-surface rounded-3xl p-5 space-y-3.5">
            <h2 className="text-sm font-semibold text-[#17231E]">লাইভ অবস্থান শেয়ারিং</h2>
            <p className="text-xs text-[#718078] leading-relaxed">
              আপনার ব্রাউজারের অনুমতি দিলে কেবল আপনার নিজস্ব অবস্থান ম্যাপে দেখা যাবে।
            </p>

            <button
              type="button"
              onClick={handleRequestGeolocation}
              disabled={geoStatus === 'loading'}
              className="w-full min-h-[46px] rounded-xl bg-[#087F5B] text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#075B45] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Crosshair className="h-4 w-4 shrink-0" />
              <span>
                {geoStatus === 'loading'
                  ? 'অবস্থান নেওয়া হচ্ছে...'
                  : geoStatus === 'active'
                    ? 'অবস্থান পুনরায় আপডেট করুন'
                    : 'আমার বর্তমান অবস্থান দেখান'}
              </span>
            </button>

            {liveCoords && (
              <div className="rounded-xl bg-[#F8FBF9] border border-[#E1EBE5] p-3 text-xs text-[#17231E] tabular-nums">
                <div className="flex items-center gap-1.5 font-medium text-[#075B45]">
                  <Navigation className="h-3.5 w-3.5" />
                  লাইভ অবস্থান সক্রিয়
                </div>
                <p className="mt-1 text-[#718078]">
                  নির্ভুলতা: ±{toBnDigits(Math.round(liveCoords.accuracy))} মিটার
                </p>
              </div>
            )}

            {geoError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-900">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
                <span>{geoError}</span>
              </div>
            )}

            <div className="pt-2 border-t border-[#E1EBE5]">
              <label
                htmlFor="manual-fallback"
                className="block text-xs text-[#718078] mb-1.5"
              >
                ম্যানুয়াল অবস্থান (অনুমতি না দিলে)
              </label>
              <select
                id="manual-fallback"
                value={manualFallbackId}
                onChange={(e) => {
                  setManualFallbackId(e.target.value);
                  if (e.target.value) setLiveCoords(null);
                }}
                className="w-full min-h-[42px] rounded-xl border border-[#E1EBE5] bg-white px-3 text-sm text-[#17231E] focus:border-[#087F5B] focus:outline-none"
              >
                <option value="">নির্বাচন করুন...</option>
                {verifiedLocations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Leaflet Map Canvas */}
        <div className="lg:col-span-8 glass-surface rounded-3xl overflow-hidden p-2">
          <div
            ref={mapContainerRef}
            className="w-full h-[420px] sm:h-[520px] lg:h-[600px] rounded-2xl overflow-hidden"
            aria-label="চট্টগ্রাম বিশ্ববিদ্যালয় ম্যাপ"
          />
          <div className="px-3 pt-2.5 pb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#718078]">
            <span>কেন্দ্র: চট্টগ্রাম বিশ্ববিদ্যালয় (২২.৪৭১৫° N, ৯১.৭৮৯০° E)</span>
            <span>মোট যাচাইকৃত পিন: {toBnDigits(verifiedLocations.length)}টি</span>
          </div>
        </div>
      </div>
    </div>
  );
}
