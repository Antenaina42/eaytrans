"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, FileDown, PackagePlus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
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
import type { ParcelStatus, ReceptionMode } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ClientParcelRow {
  id: string;
  reference: string;
  name: string;
  createdAt: string;
  weightKg: number;
  volumeM3: number;
  actualWeightKg: number | null;
  actualVolumeM3: number | null;
  receptionMode: ReceptionMode;
  status: ParcelStatus;
  isDemo: boolean;
}

export function ClientParcelsTable({ parcels }: { parcels: ClientParcelRow[] }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [modeFilter, setModeFilter] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parcels.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (modeFilter !== "ALL" && p.receptionMode !== modeFilter) return false;
      if (
        q &&
        !p.reference.toLowerCase().includes(q) &&
        !p.name.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [parcels, query, statusFilter, modeFilter]);

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="surface-card rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer par référence ou désignation..."
            className="pl-9 bg-slate-50"
          />
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v || "ALL")}>
            <SelectTrigger className="w-full sm:w-48 h-10 bg-white">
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

          <Select value={modeFilter} onValueChange={(v) => setModeFilter(v || "ALL")}>
            <SelectTrigger className="w-full sm:w-44 h-10 bg-white">
              <SelectValue placeholder="Tous les modes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tous les modes</SelectItem>
              <SelectItem value="HOME_PICKUP">Enlèvement domicile</SelectItem>
              <SelectItem value="WAREHOUSE_DROP">Dépôt entrepôt</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-500">
              Aucun colis ne correspond à vos critères.
            </p>
            <Link
              href="/client/colis/nouveau"
              className={cn(
                buttonVariants({ size: "default" }),
                "bg-[#F97316] hover:bg-[#EA580C] text-white"
              )}
            >
              <PackagePlus className="size-4 mr-1.5" />
              Déclarer un colis
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((p) => (
                <div key={p.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#0F2B5B]">
                        {p.reference}
                        <DemoBadge isDemo={p.isDemo} />
                      </div>
                      <div className="font-semibold text-slate-900 text-sm mt-0.5">
                        {p.name}
                      </div>
                    </div>
                    <ParcelStatusBadge status={p.status} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Poids</span>
                      <span className="font-semibold text-slate-800">
                        {formatWeight(p.actualWeightKg ?? p.weightKg)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Volume</span>
                      <span className="font-semibold text-slate-800">
                        {formatVolume(p.actualVolumeM3 ?? p.volumeM3)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Mode</span>
                      <span className="font-medium text-slate-700 truncate block">
                        {RECEPTION_MODE_META[p.receptionMode].shortLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/client/colis/${p.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F2B5B] px-3 h-10 text-xs font-semibold text-white touch-manipulation"
                    >
                      <Eye className="size-4" /> Voir suivi
                    </Link>
                    <a
                      href={`/api/documents/declaration-receipt/${p.id}?download=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 h-10 text-xs font-semibold text-slate-700 touch-manipulation"
                    >
                      <FileDown className="size-4 text-sky-600" /> PDF
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Référence colis</th>
                  <th className="px-4 py-3 text-left">Désignation</th>
                  <th className="px-4 py-3 text-left">Date déclaration</th>
                  <th className="px-4 py-3 text-left">Poids</th>
                  <th className="px-4 py-3 text-left">Volume</th>
                  <th className="px-4 py-3 text-left">Réception</th>
                  <th className="px-4 py-3 text-left">Statut</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0F2B5B]">
                      <div className="flex items-center gap-1.5">
                        {p.reference}
                        <DemoBadge isDemo={p.isDemo} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {p.name}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 font-medium">
                      {formatWeight(p.actualWeightKg ?? p.weightKg)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 font-medium">
                      {formatVolume(p.actualVolumeM3 ?? p.volumeM3)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {RECEPTION_MODE_META[p.receptionMode].shortLabel}
                    </td>
                    <td className="px-4 py-3.5">
                      <ParcelStatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/client/colis/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F2B5B] hover:bg-sky-50"
                        >
                          <Eye className="size-3.5" /> Fiche
                        </Link>
                        <a
                          href={`/api/documents/declaration-receipt/${p.id}?download=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                          title="Reçu PDF"
                        >
                          <FileDown className="size-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
