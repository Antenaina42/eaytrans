"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, FileDown, Search, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DemoBadge, ParcelStatusBadge } from "@/components/shared/status-badge";
import { PARCEL_STATUS_META, RECEPTION_MODE_META } from "@/lib/constants";
import { formatDate, formatVolume, formatWeight } from "@/lib/utils";
import type { ParcelCategory, ParcelStatus, ReceptionMode } from "@/types";

export interface SerializedAdminParcel {
  id: string;
  reference: string;
  name: string;
  category: ParcelCategory;
  quantity: number;
  weightKg: number;
  volumeM3: number;
  actualWeightKg: number | null;
  actualVolumeM3: number | null;
  receptionMode: ReceptionMode;
  status: ParcelStatus;
  isDemo: boolean;
  createdAt: string;
  clientName: string;
  containerNumber: string | null;
  hasReception: boolean;
}

export function AdminParcelsClient({
  initialParcels,
  initialQuery = "",
  initialStatus = "ALL",
}: {
  initialParcels: SerializedAdminParcel[];
  initialQuery?: string;
  initialStatus?: string;
}) {
  const [parcels, setParcels] = useState(initialParcels);
  const [query, setQuery] = useState(initialQuery);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const quickValidate = async (parcelId: string, status: "ACCEPTED" | "REFUSED") => {
    setUpdatingId(parcelId);
    try {
      const res = await fetch(`/api/parcels/${parcelId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          comment: status === "ACCEPTED" ? "Déclaration validée par l'administration" : "Colis refusé",
        }),
      });
      if (res.ok) {
        setParcels((prev) =>
          prev.map((p) => (p.id === parcelId ? { ...p, status } : p))
        );
        toast.success(`Colis ${status === "ACCEPTED" ? "accepté" : "refusé"}.`);
      } else {
        toast.error("Erreur lors de la validation.");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parcels.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (q) {
        return (
          p.reference.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.clientName.toLowerCase().includes(q) ||
          (p.containerNumber && p.containerNumber.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [parcels, query, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="surface-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher réf, désignation, client, conteneur..."
            className="pl-9 bg-slate-50 text-xs"
          />
        </div>

        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v || "ALL")}>
          <SelectTrigger className="w-52 bg-white text-xs">
            <SelectValue placeholder="Tous les statuts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tous les statuts</SelectItem>
            {(Object.keys(PARCEL_STATUS_META) as ParcelStatus[]).map((st) => (
              <SelectItem key={st} value={st}>
                {PARCEL_STATUS_META[st].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b text-slate-500 uppercase tracking-wider text-left">
              <tr>
                <th className="px-4 py-3">Réf Colis</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Désignation</th>
                <th className="px-4 py-3">Poids mesuré</th>
                <th className="px-4 py-3">Volume mesuré</th>
                <th className="px-4 py-3">Réception</th>
                <th className="px-4 py-3">Conteneur</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((p) => {
                const isPending =
                  p.status === "DECLARED" || p.status === "PENDING_VALIDATION";
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-bold text-[#0F2B5B]">
                      <div className="flex items-center gap-1.5">
                        {p.reference}
                        <DemoBadge isDemo={p.isDemo} />
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {p.clientName}
                    </td>
                    <td className="px-4 py-3 text-slate-700 truncate max-w-[130px]">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {formatWeight(p.actualWeightKg ?? p.weightKg)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {formatVolume(p.actualVolumeM3 ?? p.volumeM3)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {RECEPTION_MODE_META[p.receptionMode].shortLabel}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {p.containerNumber || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <ParcelStatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {isPending && (
                          <>
                            <button
                              type="button"
                              disabled={updatingId === p.id}
                              onClick={() => quickValidate(p.id, "ACCEPTED")}
                              className="size-7 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center border border-emerald-200"
                              title="Valider / Accepter"
                            >
                              <Check className="size-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === p.id}
                              onClick={() => quickValidate(p.id, "REFUSED")}
                              className="size-7 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 flex items-center justify-center border border-red-200"
                              title="Refuser"
                            >
                              <X className="size-3.5" />
                            </button>
                          </>
                        )}
                        <Link
                          href={`/admin/colis/${p.id}`}
                          className="size-7 rounded-lg bg-white border border-slate-200 text-[#0F2B5B] hover:bg-sky-50 flex items-center justify-center"
                          title="Fiche détaillée & pesée"
                        >
                          <Eye className="size-3.5" />
                        </Link>
                        <a
                          href={`/api/documents/declaration-receipt/${p.id}?download=1`}
                          className="size-7 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center"
                          title="Télécharger PDF"
                        >
                          <FileDown className="size-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
