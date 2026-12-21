"use client";

import { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Loader2, MapPin, Phone, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { GoogleMapsDispatchView } from "@/components/shared/google-maps-dispatch";
import { PickupStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PICKUP_STATUS_META, PICKUP_TIME_SLOTS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { PickupStatus } from "@/types";

export interface SerializedAdminPickup {
  id: string;
  parcelId: string;
  parcelRef: string;
  parcelName: string;
  weightKg: number;
  address: string;
  address2: string | null;
  postalCode: string;
  city: string;
  contactName: string;
  contactPhone: string;
  preferredDate: string | null;
  preferredSlot: string | null;
  latitude: number | null;
  longitude: number | null;
  status: PickupStatus;
  isDemo: boolean;
  assignedAgent: { id: string; firstName: string; lastName: string; phone: string | null } | null;
}

export function AdminPickupsClient({
  initialPickups,
  agents,
}: {
  initialPickups: SerializedAdminPickup[];
  agents: { id: string; firstName: string; lastName: string; phone: string | null }[];
}) {
  const [pickups, setPickups] = useState(initialPickups);
  const [selectedId, setSelectedId] = useState<string | null>(pickups[0]?.id ?? null);
  const [updating, setUpdating] = useState(false);

  const selected = useMemo(
    () => pickups.find((p) => p.id === selectedId) ?? null,
    [pickups, selectedId]
  );

  const pointsForMap = useMemo(
    () =>
      pickups.map((p) => ({
        id: p.id,
        parcelRef: p.parcelRef,
        city: p.city,
        postalCode: p.postalCode,
        address: p.address,
        contactName: p.contactName,
        status: p.status,
        latitude: p.latitude,
        longitude: p.longitude,
      })),
    [pickups]
  );

  // Compute optimized order (north to south by latitude)
  const optimizedOrderIds = useMemo(() => {
    return [...pickups]
      .filter((p) => p.latitude !== null && p.longitude !== null)
      .sort((a, b) => (b.latitude ?? 0) - (a.latitude ?? 0))
      .map((p) => p.id);
  }, [pickups]);

  const updatePickup = async (params: {
    status: PickupStatus;
    agentId?: string;
    slot?: string;
  }) => {
    if (!selected) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/pickups/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: params.status,
          agentId: params.agentId || selected.assignedAgent?.id || undefined,
          scheduledSlot: params.slot || selected.preferredSlot || undefined,
        }),
      });
      if (res.ok) {
        setPickups((prev) =>
          prev.map((p) =>
            p.id === selected.id
              ? {
                  ...p,
                  status: params.status,
                  assignedAgent:
                    agents.find((a) => a.id === params.agentId) || p.assignedAgent,
                }
              : p
          )
        );
        toast.success("Collecte mise à jour avec succès !");
      } else {
        toast.error("Erreur lors de la mise à jour");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Map view */}
      <GoogleMapsDispatchView
        pickups={pointsForMap}
        selectedId={selectedId}
        onSelect={(id) => setSelectedId(id)}
        optimizedOrderIds={optimizedOrderIds}
      />

      {/* Detail & List grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Pickup selector list */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="text-sm font-bold text-[#0F2B5B]">
              Toutes les demandes de collecte ({pickups.length})
            </h3>
            <span className="text-xs text-slate-500">
              Cliquez pour inspecter et affecter
            </span>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {pickups.map((p) => {
              const isSelected = p.id === selectedId;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`cursor-pointer rounded-xl border p-3 transition-all flex items-start justify-between gap-3 ${
                    isSelected
                      ? "border-sky-500 bg-sky-50/70 shadow-xs ring-1 ring-sky-300"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F2B5B]">
                        {p.parcelRef}
                      </span>
                      <span className="text-xs text-slate-700 truncate font-medium">
                        {p.parcelName}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <MapPin className="size-3 text-slate-400" />
                      <span>
                        {p.city} ({p.postalCode}) • {p.address}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Contact : {p.contactName} ({p.contactPhone})
                    </div>
                  </div>
                  <PickupStatusBadge status={p.status} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected pickup action card */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-5 flex flex-col justify-between">
          {selected ? (
            <div className="space-y-4">
              <div className="border-b pb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600">
                  Détail de la collecte
                </span>
                <h3 className="text-lg font-bold text-[#0F2B5B] mt-0.5">
                  {selected.parcelRef} — {selected.city}
                </h3>
                <p className="text-xs text-slate-500">{selected.address}</p>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex justify-between py-1 border-b">
                  <span className="text-slate-400">Date souhaitée</span>
                  <span className="font-semibold">
                    {formatDate(selected.preferredDate)}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b">
                  <span className="text-slate-400">Créneau</span>
                  <span className="font-semibold">
                    {selected.preferredSlot || "Non précisé"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b">
                  <span className="text-slate-400">Chauffeur actuel</span>
                  <span className="font-semibold text-sky-700">
                    {selected.assignedAgent
                      ? `${selected.assignedAgent.firstName} ${selected.assignedAgent.lastName}`
                      : "Non assigné"}
                  </span>
                </div>
              </div>

              {/* Action Form */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="text-xs font-bold text-[#0F2B5B]">
                  Planification &amp; Assignation Chauffeur
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500 block">
                    Affecter un agent de collecte
                  </label>
                  <Select
                    value={selected.assignedAgent?.id || "NONE"}
                    onValueChange={(val) => {
                      if (val && val !== "NONE") {
                        updatePickup({ status: "SCHEDULED", agentId: val });
                      }
                    }}
                  >
                    <SelectTrigger className="w-full bg-white text-xs h-8">
                      <SelectValue placeholder="Choisir un chauffeur..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">Aucun chauffeur</SelectItem>
                      {agents.map((ag) => (
                        <SelectItem key={ag.id} value={ag.id}>
                          {ag.firstName} {ag.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500 block">
                    Changer le statut
                  </label>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(["SCHEDULED", "IN_PROGRESS", "COMPLETED", "FAILED"] as PickupStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={updating || selected.status === st}
                          onClick={() => updatePickup({ status: st })}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                            selected.status === st
                              ? "bg-[#0F2B5B] text-white border-[#0F2B5B]"
                              : "bg-white text-slate-700 hover:bg-slate-100 border-slate-300"
                          }`}
                        >
                          {PICKUP_STATUS_META[st].label}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-20 text-center text-sm text-slate-400">
              Sélectionnez une collecte pour afficher les détails.
            </div>
          )}

          {selected && (
            <div className="pt-3 border-t flex justify-end">
              <a
                href={`/api/documents/pickup-slip/${selected.parcelId}?download=1`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2B5B] hover:bg-slate-50"
              >
                Imprimer le bon de collecte PDF
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
