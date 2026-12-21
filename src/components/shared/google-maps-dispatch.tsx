"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, MapPin, Route } from "lucide-react";
import { PICKUP_STATUS_META } from "@/lib/constants";
import type { PickupStatus } from "@/types";

export interface DispatchPickupPoint {
  id: string;
  parcelRef: string;
  city: string;
  postalCode: string;
  address: string;
  contactName: string;
  status: PickupStatus;
  latitude: number | null;
  longitude: number | null;
}

export function GoogleMapsDispatchView({
  pickups,
  selectedId,
  onSelect,
  optimizedOrderIds,
}: {
  pickups: DispatchPickupPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  optimizedOrderIds?: string[];
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<Map<string, any>>(new Map());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const polylineRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!apiKey || !containerRef.current) return;

    const init = () => {
      if (!window.google?.maps || !containerRef.current) return;
      const map = new window.google.maps.Map(containerRef.current, {
        center: { lat: 46.8, lng: 2.5 },
        zoom: 6,
        mapTypeControl: false,
      });
      mapRef.current = map;
      setReady(true);
    };

    if (window.google?.maps) {
      init();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-google-maps-loader="true"]'
    );
    if (existing) {
      existing.addEventListener("load", init);
      return;
    }

    const script = document.createElement("script");
    script.dataset.googleMapsLoader = "true";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places&language=fr&region=FR`;
    script.async = true;
    script.onload = init;
    document.head.appendChild(script);
  }, [apiKey]);

  // Render markers & route polyline
  useEffect(() => {
    if (!ready || !mapRef.current || !window.google?.maps) return;
    const map = mapRef.current;

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current.clear();

    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }

    const bounds = new window.google.maps.LatLngBounds();
    let hasBounds = false;

    pickups.forEach((p) => {
      if (p.latitude === null || p.longitude === null) return;
      const pos = { lat: p.latitude, lng: p.longitude };
      const meta = PICKUP_STATUS_META[p.status];
      const marker = new window.google.maps.Marker({
        position: pos,
        map,
        title: `${p.parcelRef} - ${p.city}`,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: p.id === selectedId ? 11 : 8,
          fillColor: meta.markerColor,
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: "#FFFFFF",
        },
      });
      marker.addListener("click", () => onSelect(p.id));
      markersRef.current.set(p.id, marker);
      bounds.extend(pos);
      hasBounds = true;
    });

    if (optimizedOrderIds && optimizedOrderIds.length > 1) {
      const path = optimizedOrderIds
        .map((id) => pickups.find((p) => p.id === id))
        .filter((p): p is DispatchPickupPoint => Boolean(p && p.latitude && p.longitude))
        .map((p) => ({ lat: p.latitude!, lng: p.longitude! }));
      if (path.length > 1) {
        polylineRef.current = new window.google.maps.Polyline({
          path,
          geodesic: true,
          strokeColor: "#0EA5E9",
          strokeOpacity: 0.9,
          strokeWeight: 4,
          map,
        });
      }
    }

    if (hasBounds && !selectedId) {
      map.fitBounds(bounds);
    }
  }, [ready, pickups, selectedId, optimizedOrderIds, onSelect]);

  // Auto-pan to selected pickup
  useEffect(() => {
    if (!ready || !mapRef.current || !selectedId) return;
    const selected = pickups.find((p) => p.id === selectedId);
    if (selected?.latitude && selected?.longitude) {
      mapRef.current.panTo({ lat: selected.latitude, lng: selected.longitude });
      mapRef.current.setZoom(13);
    }
  }, [ready, selectedId, pickups]);

  const pointsWithCoords = pickups.filter(
    (p) => p.latitude !== null && p.longitude !== null
  );

  if (!apiKey) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertCircle className="size-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">
              Carte interactive Google Maps en attente de clé API (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`)
            </div>
            <p className="mt-0.5 text-amber-800">
              Les coordonnées GPS enregistrées et le calcul d&apos;ordre de tournée fonctionnent ci-dessous. Ajoutez votre clé Google Maps Platform pour afficher la carte interactive et les tracés routiers Directions/Routes API.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {pointsWithCoords.map((p, idx) => {
            const meta = PICKUP_STATUS_META[p.status];
            const isSel = p.id === selectedId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect(p.id)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                  isSel
                    ? "border-sky-500 bg-sky-50 ring-2 ring-sky-200"
                    : "border-slate-200 bg-slate-50/70 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="size-3 rounded-full shrink-0 border border-white shadow-sm"
                    style={{ backgroundColor: meta.markerColor }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0F2B5B] truncate">
                      {optimizedOrderIds?.includes(p.id)
                        ? `#${optimizedOrderIds.indexOf(p.id) + 1} · `
                        : `${idx + 1}. `}
                      {p.parcelRef} — {p.city} ({p.postalCode})
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {p.address}
                    </div>
                  </div>
                </div>
                <MapPin className="size-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>

        {optimizedOrderIds && optimizedOrderIds.length > 1 && (
          <div className="flex items-center gap-2 text-xs text-sky-800 bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2">
            <Route className="size-4 text-sky-600 shrink-0" />
            <span>
              Ordre de tournée optimisé calculé sur {optimizedOrderIds.length} arrêts géolocalisés.
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 bg-slate-50">
        <span className="text-xs font-semibold text-[#0F2B5B]">
          Carte des collectes en France ({pointsWithCoords.length} localisées)
        </span>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          {(["REQUESTED", "SCHEDULED", "IN_PROGRESS", "COMPLETED"] as PickupStatus[]).map(
            (st) => (
              <span key={st} className="inline-flex items-center gap-1 text-slate-600">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: PICKUP_STATUS_META[st].markerColor }}
                />
                {PICKUP_STATUS_META[st].label}
              </span>
            )
          )}
        </div>
      </div>
      <div ref={containerRef} className="h-[420px] w-full bg-slate-100" />
    </div>
  );
}
