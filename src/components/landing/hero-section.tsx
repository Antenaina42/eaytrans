"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Anchor,
  ArrowRight,
  Compass,
  PackageCheck,
  ShieldCheck,
  Ship,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HeroSection({
  departurePort = "Le Havre / Paris-Nord",
  arrivalPort = "Toamasina (Tamatave)",
}: {
  departurePort?: string;
  arrivalPort?: string;
}) {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#081733] pt-20 pb-16">
      {/* Background photographic asset */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-port.jpg"
          alt="Terminal maritime de conteneurs en France"
          fill
          priority
          className="object-cover object-center opacity-50 scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07152E]/95 via-[#0B2249]/85 to-[#0B2249]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07152E] via-transparent to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-4 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur-md"
            >
              <span className="size-2 rounded-full bg-sky-400 animate-pulse" />
              <span>Corridor Maritime International France → Madagascar</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]"
            >
              Vos colis de France à Madagascar,{" "}
              <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-orange-300 bg-clip-text text-transparent">
                en toute simplicité.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-2xl"
            >
              Nous facilitons le regroupement et l&apos;expédition de vos marchandises
              depuis la France vers Madagascar. Déposez vos colis ou demandez
              leur récupération, nous nous occupons du reste.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Link
                href="/inscription"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 px-6 text-base font-semibold bg-[#F97316] hover:bg-[#EA580C] text-white shadow-lg shadow-orange-600/25 rounded-xl"
                )}
              >
                Expédier mes colis
                <ArrowRight className="size-4 ml-1" />
              </Link>
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 px-6 text-base font-semibold border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white backdrop-blur-md rounded-xl"
                )}
              >
                Découvrir nos services
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-xl"
            >
              <div>
                <div className="flex items-center gap-1.5 text-sky-300 text-xs font-medium">
                  <PackageCheck className="size-4" /> Contrôle réel
                </div>
                <div className="text-sm font-semibold text-white mt-1">
                  Pesée &amp; Cubage
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sky-300 text-xs font-medium">
                  <ShieldCheck className="size-4" /> Groupage sécurisé
                </div>
                <div className="text-sm font-semibold text-white mt-1">
                  Conteneurs dédiés
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sky-300 text-xs font-medium">
                  <Compass className="size-4" /> Traçabilité
                </div>
                <div className="text-sm font-semibold text-white mt-1">
                  Timeline transparente
                </div>
              </div>
            </motion.div>
          </div>

          {/* Animated France -> Madagascar Route Telemetry Card */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-white/15 bg-slate-950/65 backdrop-blur-xl p-6 text-white shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-sky-400">
                    Liaison Maritime Directe
                  </span>
                  <h2 className="text-lg font-bold mt-0.5">
                    France 🇫🇷 → Madagascar 🇲🇬
                  </h2>
                </div>
                <div className="flex size-10 items-center justify-center rounded-2xl bg-sky-500/20 border border-sky-400/30 text-sky-300">
                  <Ship className="size-5" />
                </div>
              </div>

              {/* Animated SVG Shipping Arc */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <div className="text-slate-400">Origine</div>
                    <div className="font-semibold text-white">{departurePort}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400">Destination</div>
                    <div className="font-semibold text-white">{arrivalPort}</div>
                  </div>
                </div>

                <div className="relative h-14 flex items-center">
                  <svg viewBox="0 0 360 56" className="w-full h-full overflow-visible">
                    <path
                      d="M 16 40 Q 180 2 344 40"
                      fill="none"
                      stroke="rgba(148,163,184,0.35)"
                      strokeWidth="2"
                      strokeDasharray="5 5"
                    />
                    <motion.path
                      d="M 16 40 Q 180 2 344 40"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.5 }}
                    />
                    <circle cx="16" cy="40" r="5" fill="#F97316" />
                    <circle cx="344" cy="40" r="5" fill="#10B981" />
                  </svg>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Anchor className="size-3 text-sky-400" /> Consolidation entrepôt France
                  </span>
                  <span className="text-sky-300 font-medium">Suivi étape par étape</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <Link
                  href="/suivi"
                  className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 p-3.5 transition-colors"
                >
                  <div className="font-semibold text-white">Suivre un colis</div>
                  <div className="text-slate-400 mt-0.5">Par référence COL-...</div>
                </Link>
                <Link
                  href="/tarifs"
                  className="rounded-xl border border-sky-400/25 bg-sky-500/15 hover:bg-sky-500/25 p-3.5 transition-colors"
                >
                  <div className="font-semibold text-sky-200">Estimer un tarif</div>
                  <div className="text-sky-300/80 mt-0.5">Calcul m³ &amp; kg en direct</div>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
