"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Check, Euro } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { calculateVolumeM3, cn, formatCurrency } from "@/lib/utils";

export interface PublicTariffItem {
  id: string;
  name: string;
  description: string | null;
  pricePerKg: number | null;
  pricePerM3: number | null;
  pickupFee: number | null;
  extraFee: number | null;
  discountPercent: number | null;
  minimumCharge: number | null;
  currency: string;
  billingBasis: string;
  isDefault: boolean;
}

export function PricingSection({
  tariffs,
  eurToMgaRate,
}: {
  tariffs: PublicTariffItem[];
  eurToMgaRate: number | null;
}) {
  const [lengthCm, setLengthCm] = useState(80);
  const [widthCm, setWidthCm] = useState(60);
  const [heightCm, setHeightCm] = useState(50);
  const [weightKg, setWeightKg] = useState(25);
  const [withPickup, setWithPickup] = useState(false);

  const volumeM3 = calculateVolumeM3(lengthCm, widthCm, heightCm);
  const activeTariff = tariffs.find((t) => t.isDefault) ?? tariffs[0] ?? null;

  const computeEstimate = (t: PublicTariffItem) => {
    const byWeight = weightKg * (t.pricePerKg ?? 0);
    const byVol = volumeM3 * (t.pricePerM3 ?? 0);
    let base = byVol;
    if (t.billingBasis === "WEIGHT") base = byWeight;
    if (t.billingBasis === "MAX") base = Math.max(byWeight, byVol);
    base = Math.max(base, t.minimumCharge ?? 0);
    const pickup = withPickup ? (t.pickupFee ?? 0) : 0;
    const extra = t.extraFee ?? 0;
    const subtotal = base + pickup + extra;
    const discount = (subtotal * (t.discountPercent ?? 0)) / 100;
    return Number((subtotal - discount).toFixed(2));
  };

  return (
    <section id="tarifs" className="py-20 sm:py-24 bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
            Grille Tarifaire Administrable
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2B5B]">
            Nos tarifs transparents
          </h2>
          <p className="text-slate-600 text-base">
            Tous les tarifs affichés ci-dessous proviennent directement de la configuration en vigueur dans le back-office de l&apos;entreprise, en euros (EUR) avec conversion en ariary (MGA).
          </p>
        </div>

        {tariffs.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center space-y-4">
            <Euro className="size-10 text-sky-500 mx-auto" />
            <h3 className="text-xl font-bold text-[#0F2B5B]">
              Tarification personnalisée sur devis
            </h3>
            <p className="text-sm text-slate-600 max-w-xl mx-auto">
              Aucune grille tarifaire publique n&apos;est encore publiée. Déclarez votre colis ou contactez notre équipe pour recevoir un devis précis.
            </p>
            <Link
              href="/contact"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-[#0F2B5B] text-white"
              )}
            >
              Demander un devis
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {tariffs.map((t) => (
                <div
                  key={t.id}
                  className={cn(
                    "surface-card rounded-2xl p-6 flex flex-col justify-between space-y-5",
                    t.isDefault && "ring-2 ring-sky-500/70"
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#0F2B5B]">{t.name}</h3>
                      {t.isDefault && (
                        <Badge className="bg-sky-500 text-white border-0">
                          Recommandé
                        </Badge>
                      )}
                    </div>
                    {t.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {t.description}
                      </p>
                    )}

                    <div className="pt-2 space-y-2 text-sm">
                      {t.pricePerM3 !== null && (
                        <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                          <span className="text-slate-600">Tarif au volume</span>
                          <span className="font-bold text-[#0F2B5B]">
                            {formatCurrency(t.pricePerM3, t.currency)} / m³
                          </span>
                        </div>
                      )}
                      {t.pricePerKg !== null && (
                        <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                          <span className="text-slate-600">Tarif au poids</span>
                          <span className="font-bold text-[#0F2B5B]">
                            {formatCurrency(t.pricePerKg, t.currency)} / kg
                          </span>
                        </div>
                      )}
                      {t.pickupFee !== null && (
                        <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                          <span className="text-slate-600">Frais collecte domicile</span>
                          <span className="font-semibold text-slate-800">
                            {formatCurrency(t.pickupFee, t.currency)}
                          </span>
                        </div>
                      )}
                      {t.minimumCharge !== null && (
                        <div className="flex items-center justify-between py-1.5">
                          <span className="text-slate-600">Minimum facturé</span>
                          <span className="font-semibold text-slate-800">
                            {formatCurrency(t.minimumCharge, t.currency)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                      <Check className="size-4 shrink-0" />
                      <span>
                        Base de calcul :{" "}
                        {t.billingBasis === "MAX"
                          ? "Max(Volume, Poids)"
                          : t.billingBasis === "WEIGHT"
                          ? "Poids (kg)"
                          : "Volume (m³)"}
                      </span>
                    </div>
                    <Link
                      href="/inscription"
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "w-full bg-[#0F2B5B] hover:bg-[#0B2249] text-white"
                      )}
                    >
                      Expédier avec ce tarif
                      <ArrowRight className="size-4 ml-1" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Live Estimator */}
            {activeTariff && (
              <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-5 bg-white">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 border border-sky-200">
                    <Calculator className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#0F2B5B]">
                      Simulateur de volume &amp; estimation
                    </h3>
                    <p className="text-xs text-slate-500">
                      Basé sur « {activeTariff.name} »
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <Label className="text-xs">Long. (cm)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={lengthCm}
                      onChange={(e) => setLengthCm(Number(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Larg. (cm)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={widthCm}
                      onChange={(e) => setWidthCm(Number(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Haut. (cm)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Poids (kg)</Label>
                    <Input
                      type="number"
                      min={0.1}
                      step={0.5}
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={withPickup}
                    onChange={(e) => setWithPickup(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Inclure l&apos;enlèvement à domicile en France
                </label>

                <div className="rounded-xl bg-[#091B3A] text-white p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Volume calculé</span>
                    <span className="font-mono font-bold text-sky-300">
                      {volumeM3.toFixed(4)} m³
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <span className="text-sm font-medium">Estimation indicative</span>
                    <div className="text-right">
                      <div className="text-xl font-extrabold text-orange-400">
                        {formatCurrency(computeEstimate(activeTariff), activeTariff.currency)}
                      </div>
                      {eurToMgaRate && (
                        <div className="text-xs text-slate-300">
                          ≈ {formatCurrency(computeEstimate(activeTariff) * eurToMgaRate, "MGA")}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
