"use client";

import { motion } from "motion/react";
import { AlertTriangle, Box, Scale, CheckCircle2 } from "lucide-react";
import { cn, formatVolume, formatWeight } from "@/lib/utils";
import type { ContainerFillMetrics } from "@/types";

interface ParcelSlot {
  id: string;
  reference: string;
  name: string;
  volumeM3: number;
  weightKg: number;
}

const SLOT_COLORS = [
  "from-sky-500 to-blue-600",
  "from-amber-400 to-orange-500",
  "from-emerald-500 to-teal-600",
  "from-indigo-500 to-violet-600",
  "from-cyan-500 to-sky-600",
];

export function Container2DVisualizer({
  containerNumber,
  metrics,
  parcels = [],
  compact = false,
}: {
  containerNumber: string;
  metrics: ContainerFillMetrics;
  parcels?: ParcelSlot[];
  compact?: boolean;
}) {
  const fillPct = Math.min(100, Math.max(0, metrics.volumeFillPercent));
  const weightPct = Math.min(100, Math.max(0, metrics.weightFillPercent));

  const barColor =
    fillPct >= 90
      ? "bg-gradient-to-r from-orange-500 to-red-600"
      : fillPct >= 75
      ? "bg-gradient-to-r from-amber-400 to-orange-500"
      : fillPct >= 50
      ? "bg-gradient-to-r from-sky-500 to-blue-600"
      : "bg-gradient-to-r from-emerald-400 to-sky-500";

  return (
    <div className="space-y-5">
      {/* Cross-section container schematic */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-slate-100/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-2.5 rounded-full bg-sky-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F2B5B]">
              Vue 2D Écorchée — {containerNumber}
            </span>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            {metrics.parcelCount} colis chargés
          </span>
        </div>

        {/* Shipping container frame */}
        <div className="relative rounded-xl border-4 border-[#0F2B5B] bg-white p-2 shadow-inner overflow-hidden">
          {/* Corrugated ribs background */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #0F2B5B, #0F2B5B 4px, transparent 4px, transparent 16px)",
            }}
          />

          {/* Threshold guide lines */}
          {[50, 75, 90].map((t) => (
            <div
              key={t}
              style={{ left: `${t}%` }}
              className="absolute top-0 bottom-0 border-l border-dashed border-slate-300 z-10 pointer-events-none"
            >
              <span className="absolute top-1 -translate-x-1/2 rounded bg-slate-100 px-1 text-[9px] font-bold text-slate-500">
                {t}%
              </span>
            </div>
          ))}

          {/* Cargo fill */}
          <div className={cn("relative flex items-end gap-1 rounded-lg bg-slate-50/80 overflow-hidden", compact ? "h-32" : "h-44")}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${fillPct}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="h-full flex flex-wrap content-end gap-1 p-1.5 bg-sky-50/90 border-r-2 border-sky-500 relative overflow-hidden"
            >
              {parcels.length > 0 ? (
                parcels.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: Math.min(idx * 0.06, 0.6) }}
                    title={`${p.reference} — ${p.name} (${p.volumeM3.toFixed(3)} m³, ${p.weightKg} kg)`}
                    className={cn(
                      "rounded-md bg-gradient-to-br text-white text-[10px] font-semibold px-2 py-1.5 shadow-sm flex items-center justify-center border border-white/25 min-w-[54px] flex-1",
                      SLOT_COLORS[idx % SLOT_COLORS.length]
                    )}
                    style={{
                      minHeight: `${Math.max(28, Math.min(72, Math.round((p.volumeM3 / Math.max(metrics.capacityM3, 1)) * 450)))}px`,
                    }}
                  >
                    <span className="truncate max-w-[90px]">{p.reference}</span>
                  </motion.div>
                ))
              ) : fillPct > 0 ? (
                <div className="w-full h-full rounded-md bg-gradient-to-r from-[#0F2B5B] via-[#0B4A7D] to-sky-500 opacity-85 flex items-center justify-center text-white text-xs font-semibold">
                  Volume occupé : {fillPct}%
                </div>
              ) : null}
            </motion.div>

            {fillPct === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-slate-400">
                Conteneur actuellement vide (0%)
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dual progress meters: Volume vs Weight */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[#0F2B5B]">
              <Box className="size-4 text-sky-500" />
              Remplissage volumétrique
            </span>
            <span className="font-bold text-[#0F2B5B]">{fillPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${fillPct}%` }}
              transition={{ duration: 0.8 }}
              className={cn("h-full rounded-full", barColor)}
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-500">
            <span>Utilisé : {formatVolume(metrics.usedVolumeM3)}</span>
            <span>Restant : {formatVolume(metrics.remainingVolumeM3)}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[#0F2B5B]">
              <Scale className="size-4 text-[#F97316]" />
              Charge utile (Poids)
            </span>
            <span className="font-bold text-[#0F2B5B]">{weightPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${weightPct}%` }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className={cn(
                "h-full rounded-full",
                weightPct >= 90
                  ? "bg-red-500"
                  : weightPct >= 75
                  ? "bg-orange-500"
                  : "bg-indigo-500"
              )}
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-500">
            <span>Utilisé : {formatWeight(metrics.usedWeightKg)}</span>
            <span>Restant : {formatWeight(metrics.remainingWeightKg)}</span>
          </div>
        </div>
      </div>

      {/* Active alerts */}
      {metrics.activeAlerts.length > 0 && (
        <div className="space-y-2">
          {metrics.activeAlerts.map((alert, i) => (
            <div
              key={i}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium",
                alert.level === "CRITICAL" || alert.level === "WEIGHT_WARNING"
                  ? "bg-red-50 border-red-200 text-red-800"
                  : alert.level === "WARNING"
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-sky-50 border-sky-200 text-sky-800"
              )}
            >
              {alert.level === "INFO" ? (
                <CheckCircle2 className="size-4 shrink-0" />
              ) : (
                <AlertTriangle className="size-4 shrink-0" />
              )}
              <span>{alert.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
