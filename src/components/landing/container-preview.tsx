"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, Container as ContainerIcon, Play, RotateCcw, Scale } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Container2DVisualizer } from "@/components/container/container-2d";
import { computeContainerMetrics } from "@/lib/metrics";
import { cn, formatVolume, formatWeight } from "@/lib/utils";

export interface PublicContainerSnapshot {
  containerNumber: string;
  capacityM3: number;
  maxWeightKg: number;
  usedVolumeM3: number;
  usedWeightKg: number;
  parcelCount: number;
  isDemo: boolean;
}

export function ContainerPreviewSection({
  snapshot,
}: {
  snapshot: PublicContainerSnapshot | null;
}) {
  const baseCapacity = snapshot?.capacityM3 ?? 33.2;
  const baseWeightMax = snapshot?.maxWeightKg ?? 21700;
  const realUsedVol = snapshot?.usedVolumeM3 ?? 0;
  const realUsedWeight = snapshot?.usedWeightKg ?? 0;
  const realParcelCount = snapshot?.parcelCount ?? 0;

  const [simRatio, setSimRatio] = useState<number | null>(null);

  const displayedUsedVol =
    simRatio !== null ? Number((baseCapacity * simRatio).toFixed(3)) : realUsedVol;
  const displayedUsedWeight =
    simRatio !== null ? Number((baseWeightMax * simRatio * 0.72).toFixed(1)) : realUsedWeight;
  const displayedCount =
    simRatio !== null ? Math.max(0, Math.round(simRatio * 18)) : realParcelCount;

  const metrics = computeContainerMetrics({
    capacityM3: baseCapacity,
    maxWeightKg: baseWeightMax,
    usedVolumeM3: displayedUsedVol,
    usedWeightKg: displayedUsedWeight,
    parcelCount: displayedCount,
  });

  const runProgressiveDemo = () => {
    const steps = [0.2, 0.4, 0.6, 0.8, 1.0];
    steps.forEach((ratio, idx) => {
      setTimeout(() => setSimRatio(ratio), idx * 450);
    });
  };

  return (
    <section className="py-20 sm:py-24 bg-white border-y border-slate-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
                Suivi de Groupage en Temps Réel
              </span>
              {snapshot?.isDemo && (
                <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-300 text-[10px]">
                  Conteneur Démo
                </Badge>
              )}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2B5B]">
              Visualisation dynamique du conteneur maritime
            </h2>
            <p className="text-slate-600 text-base">
              Suivez le remplissage réel de nos conteneurs en cours de consolidation avant le départ vers Madagascar. Seuls les colis physiquement reçus et contrôlés sont comptabilisés.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={runProgressiveDemo}
              className="border-sky-300 text-[#0F2B5B] hover:bg-sky-50"
            >
              <Play className="size-3.5 mr-1.5 text-sky-600" /> Simuler le remplissage (0 → 100%)
            </Button>
            {simRatio !== null && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSimRatio(null)}
                className="text-slate-600"
              >
                <RotateCcw className="size-3.5 mr-1" /> Revenir aux données réelles
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <Container2DVisualizer
              containerNumber={snapshot?.containerNumber || "PROCHAIN-CONTENEUR"}
              metrics={metrics}
            />
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#0F2B5B] flex items-center gap-2">
                  <ContainerIcon className="size-5 text-sky-500" />
                  Indicateurs du conteneur
                </h3>
                <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
                  {metrics.volumeFillPercent}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                  <div className="text-[11px] text-slate-500">Capacité totale</div>
                  <div className="font-bold text-[#0F2B5B] mt-0.5">
                    {formatVolume(metrics.capacityM3)}
                  </div>
                </div>
                <div className="rounded-xl bg-sky-50/70 p-3 border border-sky-100">
                  <div className="text-[11px] text-sky-700">Volume occupé</div>
                  <div className="font-bold text-sky-900 mt-0.5">
                    {formatVolume(metrics.usedVolumeM3)}
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-50/70 p-3 border border-emerald-100">
                  <div className="text-[11px] text-emerald-700">Volume restant</div>
                  <div className="font-bold text-emerald-900 mt-0.5">
                    {formatVolume(metrics.remainingVolumeM3)}
                  </div>
                </div>
                <div className="rounded-xl bg-orange-50/70 p-3 border border-orange-100">
                  <div className="text-[11px] text-orange-700 flex items-center gap-1">
                    <Box className="size-3" /> Colis acceptés
                  </div>
                  <div className="font-bold text-orange-900 mt-0.5">
                    {metrics.parcelCount} colis
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Scale className="size-4 text-[#0F2B5B]" />
                  Poids total enregistré
                </div>
                <span className="text-sm font-bold text-[#0F2B5B]">
                  {formatWeight(metrics.usedWeightKg)}
                </span>
              </div>

              <Link
                href="/inscription"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold"
                )}
              >
                Réserver ma place dans ce conteneur
                <ArrowRight className="size-4 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
