"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, MapPin, Navigation, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface AddressLocationValue {
  address: string;
  postalCode: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google?: any;
  }
}

function loadGoogleMapsScript(apiKey: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.maps) return Promise.resolve();

  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-google-maps-loader="true"]'
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Erreur chargement Google Maps")));
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.dataset.googleMapsLoader = "true";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places&language=fr&region=FR`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Impossible de charger Google Maps Platform."));
    document.head.appendChild(script);
  });
}

export function GoogleMapsAddressPicker({
  value,
  onChange,
}: {
  value: AddressLocationValue;
  onChange: (next: AddressLocationValue) => void;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const autocompleteInputRef = useRef<HTMLInputElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const [geocoding, setGeocoding] = useState(false);

  const latestValueRef = useRef(value);
  latestValueRef.current = value;

  useEffect(() => {
    if (!apiKey) return;
    let active = true;
    loadGoogleMapsScript(apiKey)
      .then(() => {
        if (!active || !window.google?.maps || !mapContainerRef.current) return;
        setMapsLoaded(true);

        const initialPos = {
          lat: value.latitude ?? 48.8566,
          lng: value.longitude ?? 2.3522,
        };

        const map = new window.google.maps.Map(mapContainerRef.current, {
          center: initialPos,
          zoom: value.latitude ? 15 : 6,
          mapTypeControl: false,
          streetViewControl: false,
        });
        mapRef.current = map;

        const marker = new window.google.maps.Marker({
          position: initialPos,
          map,
          draggable: true,
          title: "Lieu d'enlèvement exact",
        });
        markerRef.current = marker;

        const geocoder = new window.google.maps.Geocoder();

        const updateFromCoords = (lat: number, lng: number) => {
          geocoder.geocode(
            { location: { lat, lng } },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (results: any[], status: string) => {
              const cur = latestValueRef.current;
              if (status === "OK" && results?.[0]) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const comps: any[] = results[0].address_components || [];
                const streetNum =
                  comps.find((c) => c.types.includes("street_number"))?.long_name || "";
                const route =
                  comps.find((c) => c.types.includes("route"))?.long_name || "";
                const postalCode =
                  comps.find((c) => c.types.includes("postal_code"))?.long_name ||
                  cur.postalCode;
                const city =
                  comps.find((c) => c.types.includes("locality"))?.long_name ||
                  cur.city;
                const street = [streetNum, route].filter(Boolean).join(" ");

                onChange({
                  address: street || cur.address || results[0].formatted_address,
                  postalCode,
                  city,
                  latitude: Number(lat.toFixed(6)),
                  longitude: Number(lng.toFixed(6)),
                });
              } else {
                onChange({
                  ...cur,
                  latitude: Number(lat.toFixed(6)),
                  longitude: Number(lng.toFixed(6)),
                });
              }
            }
          );
        };

        marker.addListener("dragend", () => {
          const pos = marker.getPosition();
          if (pos) updateFromCoords(pos.lat(), pos.lng());
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        map.addListener("click", (e: any) => {
          if (!e?.latLng) return;
          marker.setPosition(e.latLng);
          updateFromCoords(e.latLng.lat(), e.latLng.lng());
        });

        if (autocompleteInputRef.current && window.google.maps.places) {
          const ac = new window.google.maps.places.Autocomplete(
            autocompleteInputRef.current,
            {
              componentRestrictions: { country: "fr" },
              fields: ["address_components", "formatted_address", "geometry"],
            }
          );
          ac.addListener("place_changed", () => {
            const place = ac.getPlace();
            if (!place?.geometry?.location) return;
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const comps: any[] = place.address_components || [];
            const streetNum =
              comps.find((c) => c.types.includes("street_number"))?.long_name || "";
            const route =
              comps.find((c) => c.types.includes("route"))?.long_name || "";
            const postalCode =
              comps.find((c) => c.types.includes("postal_code"))?.long_name || "";
            const city =
              comps.find((c) => c.types.includes("locality"))?.long_name || "";
            const street = [streetNum, route].filter(Boolean).join(" ");

            map.setCenter({ lat, lng });
            map.setZoom(16);
            marker.setPosition({ lat, lng });

            onChange({
              address: street || place.formatted_address || "",
              postalCode,
              city,
              latitude: Number(lat.toFixed(6)),
              longitude: Number(lng.toFixed(6)),
            });
          });
        }
      })
      .catch((err: Error) => {
        if (active) setMapsError(err.message);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  const handleGeocodeFrenchAddress = async () => {
    const query = [value.address, value.postalCode, value.city, "France"]
      .filter(Boolean)
      .join(", ");
    if (!query.trim()) return;
    setGeocoding(true);
    try {
      const res = await fetch(`/api/maps/geocode?address=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (res.ok && data.latitude && data.longitude) {
        onChange({
          ...value,
          latitude: data.latitude,
          longitude: data.longitude,
        });
        if (mapRef.current && markerRef.current) {
          const pos = { lat: data.latitude, lng: data.longitude };
          mapRef.current.setCenter(pos);
          mapRef.current.setZoom(15);
          markerRef.current.setPosition(pos);
        }
      } else {
        setMapsError(data.error || "Géocodage indisponible sans clé API Google Maps.");
      }
    } catch {
      setMapsError("Erreur réseau lors de la localisation de l'adresse.");
    } finally {
      setGeocoding(false);
    }
  };

  const handleBrowserLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lng = Number(pos.coords.longitude.toFixed(6));
      onChange({ ...value, latitude: lat, longitude: lng });
      if (mapRef.current && markerRef.current) {
        mapRef.current.setCenter({ lat, lng });
        mapRef.current.setZoom(15);
        markerRef.current.setPosition({ lat, lng });
      }
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F2B5B]">
          <MapPin className="size-4 text-sky-500" />
          Localisation précise sur carte (France)
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBrowserLocation}
            className="text-xs"
          >
            <Navigation className="size-3.5 mr-1" /> Ma position
          </Button>
          {apiKey && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={geocoding}
              onClick={handleGeocodeFrenchAddress}
              className="text-xs"
            >
              <Compass className="size-3.5 mr-1" />
              {geocoding ? "Localisation..." : "Centrer sur l'adresse"}
            </Button>
          )}
        </div>
      </div>

      {apiKey ? (
        <>
          <Input
            ref={autocompleteInputRef}
            placeholder="Recherche intelligente d'adresse (Google Places Autocomplete)..."
            className="bg-white"
          />
          <div
            ref={mapContainerRef}
            className="h-64 w-full rounded-xl border border-slate-200 bg-slate-100 overflow-hidden"
          />
          {mapsLoaded && (
            <p className="text-[11px] text-slate-500">
              Cliquez sur la carte ou déplacez le marqueur pour ajuster le point exact de collecte.
            </p>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Clé API Google Maps Platform non configurée (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`)
              </p>
              <p className="text-amber-800 mt-0.5">
                L&apos;autocomplétion Google Places et la carte interactive s&apos;activeront automatiquement dès qu&apos;une clé Google Maps sera ajoutée dans `.env`. Vous pouvez néanmoins saisir votre adresse complète ci-dessus et utiliser « Ma position » si souhaité.
              </p>
            </div>
          </div>
        </div>
      )}

      {mapsError && (
        <p className="text-xs text-red-600">{mapsError}</p>
      )}

      {value.latitude !== null && value.longitude !== null && (
        <div className="flex items-center gap-4 text-[11px] font-mono text-slate-600 bg-white rounded-lg border px-3 py-1.5">
          <span>Lat: {value.latitude}</span>
          <span>Lng: {value.longitude}</span>
        </div>
      )}
    </div>
  );
}
