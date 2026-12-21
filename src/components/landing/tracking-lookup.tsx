"use client";

import { useState } from "react";
import { PackageSearch, Search, Ship, Loader2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ParcelStatusBadge, ShipmentStatusBadge, DemoBadge } from "@/components/shared/status-badge";
import { ParcelTrackingTimeline } from "@/components/shared/parcel-timeline";
import { RECEPTION_MODE_META } from "@/lib/constants";
import { formatDate, formatVolume, formatWeight } from "@/lib/utils";
import type { ParcelStatus, ReceptionMode, ShipmentStatus } from "@/types";

interface TrackedParcel {
  reference: string;
  name: string;
  status: ParcelStatus;
  receptionMode: ReceptionMode;
  volumeM3: number;
  weightKg: number;
  createdAt: string;
  isDemo: boolean;
  statusHistory: {
    id: string;
    status: ParcelStatus;
    comment: string | null;
    agentName: string | null;
    createdAt: string;
  }[];
  container: {
    containerNumber: string;
    departurePort: string | null;
    arrivalPort: string | null;
    plannedDepartureDate: string | null;
    plannedArrivalDate: string | null;
    shipment: {
      reference: string;
      status: ShipmentStatus;
      shippingCompany: string | null;
      departurePort: string | null;
      arrivalPort: string | null;
      plannedDepartureDate: string | null;
      actualDepartureDate: string | null;
      plannedArrivalDate: string | null;
      actualArrivalDate: string | null;
    } | null;
  } | null;
}

export function TrackingLookup({ initialRef = "" }: { initialRef?: string }) {
  const [ref, setRef] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedParcel | null>(null);

  const handleLookup = async (targetRef?: string) => {
    const query = (targetRef ?? ref).trim().toUpperCase();
    if (!query) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/track?ref=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(data.error || "Colis introuvable.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Erreur de connexion au service de suivi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <Input
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="Saisissez votre référence colis (ex: COL-DEMO-1001)..."
              className="pl-10 h-12 text-base"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            size="lg"
            className="h-12 px-7 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin mr-2" />
            ) : (
              <PackageSearch className="size-4 mr-2" />
            )}
            Rechercher
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Exemples de démonstration :</span>
          {["COL-DEMO-1001", "COL-DEMO-1005", "COL-DEMO-1007"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setRef(sample);
                handleLookup(sample);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[#0F2B5B] hover:bg-sky-50 hover:border-sky-300 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          {error}
        </div>
      )}

      {result && (
        <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">
                  {result.reference}
                </span>
                <DemoBadge isDemo={result.isDemo} />
              </div>
              <h2 className="text-xl font-bold text-[#0F2B5B] pt-1">
                {result.name}
              </h2>
              <p className="text-xs text-slate-500">
                Déclaré le {formatDate(result.createdAt)} •{" "}
                {RECEPTION_MODE_META[result.receptionMode].label} •{" "}
                {formatWeight(result.weightKg)} • {formatVolume(result.volumeM3)}
              </p>
            </div>
            <ParcelStatusBadge status={result.status} />
          </div>

          {result.container && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-[#0F2B5B] text-white">
                  <Ship className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500">
                    Conteneur &amp; Expédition
                  </div>
                  <div className="text-sm font-bold text-[#0F2B5B]">
                    {result.container.containerNumber}
                    {result.container.shipment
                      ? ` • ${result.container.shipment.reference}`
                      : ""}
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-2 mt-0.5">
                    <span>
                      {result.container.shipment?.departurePort ||
                        result.container.departurePort ||
                        "France"}{" "}
                      →{" "}
                      {result.container.shipment?.arrivalPort ||
                        result.container.arrivalPort ||
                        "Madagascar"}
                    </span>
                    {result.container.shipment?.plannedDepartureDate && (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Calendar className="size-3" />
                        Départ prévu :{" "}
                        {formatDate(result.container.shipment.plannedDepartureDate)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {result.container.shipment && (
                <ShipmentStatusBadge status={result.container.shipment.status} />
              )}
            </div>
          )}

          <ParcelTrackingTimeline
            currentStatus={result.status}
            history={result.statusHistory}
          />
        </div>
      )}
    </div>
  );
}
