"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Anchor, Compass, MapPin, Ship } from "lucide-react";

const PORTS = [
  {
    country: "France",
    flag: "🇫🇷",
    hub: "Hub Entrepôt Paris-Nord / Gonesse",
    port: "Port du Havre & Port de Marseille",
    role: "Collecte nationale, réception, contrôle physique & groupage conteneur",
  },
  {
    country: "Madagascar",
    flag: "🇲🇬",
    hub: "Point de débarquement & livraison",
    port: "Port de Toamasina (Tamatave) → Antananarivo",
    role: "Déchargement, formalités douanières, mise à disposition & retrait",
  },
];

export function DestinationSection() {
  return (
    <section className="py-20 sm:py-24 bg-[#091B3A] text-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Corridor Maritime International
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Une liaison maîtrisée entre les ports français et Madagascar
            </h2>
            <p className="text-slate-300 text-base leading-relaxed">
              Nous assurons la continuité logistique complète entre nos hubs de réception en France et l&apos;arrivée au port de Toamasina, avec suivi documentaire et informations vérifiées à chaque étape.
            </p>

            <div className="space-y-4">
              {PORTS.map((p, idx) => (
                <motion.div
                  key={p.country}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{p.flag}</span>
                    <div>
                      <div className="text-sm font-bold text-white">{p.country} — {p.hub}</div>
                      <div className="text-xs text-sky-300 flex items-center gap-1.5 mt-0.5">
                        <Anchor className="size-3.5" /> {p.port}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{p.role}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            {/* Stylized Maritime Trajectory Map */}
            <div className="rounded-3xl border border-white/15 bg-[#0D2550] p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between text-xs text-sky-200">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Compass className="size-4 text-sky-400" /> Trajet maritime France → Océan Indien
                </span>
                <span className="text-slate-400">Via Canal de Suez</span>
              </div>

              <div className="relative h-56 rounded-2xl overflow-hidden border border-white/10 bg-[#07152E]">
                <svg viewBox="0 0 600 260" className="w-full h-full">
                  <defs>
                    <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#F97316" />
                      <stop offset="50%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>
                  {/* Subtle ocean grid */}
                  <g stroke="rgba(148,163,184,0.09)" strokeWidth="1">
                    {[40, 80, 120, 160, 200, 240].map((y) => (
                      <line key={y} x1="0" y1={y} x2="600" y2={y} />
                    ))}
                    {[80, 160, 240, 320, 400, 480, 560].map((x) => (
                      <line key={x} x1={x} y1="0" x2={x} y2="260" />
                    ))}
                  </g>
                  {/* Stylized continents silhouettes */}
                  <path
                    d="M 85 25 L 175 20 L 190 65 L 135 80 L 95 60 Z"
                    fill="rgba(255,255,255,0.08)"
                    stroke="rgba(56,189,248,0.25)"
                  />
                  <path
                    d="M 140 95 L 260 95 L 330 140 L 295 225 L 200 230 L 155 155 Z"
                    fill="rgba(255,255,255,0.06)"
                    stroke="rgba(255,255,255,0.12)"
                  />
                  {/* Madagascar island */}
                  <path
                    d="M 465 165 L 490 155 L 495 205 L 470 220 L 455 195 Z"
                    fill="rgba(16,185,129,0.25)"
                    stroke="#10B981"
                    strokeWidth="1.5"
                  />
                  {/* Maritime Route Path */}
                  <path
                    d="M 125 48 C 195 75, 290 78, 345 105 C 405 135, 435 155, 474 184"
                    fill="none"
                    stroke="rgba(56,189,248,0.25)"
                    strokeWidth="3"
                    strokeDasharray="6 6"
                  />
                  <motion.path
                    d="M 125 48 C 195 75, 290 78, 345 105 C 405 135, 435 155, 474 184"
                    fill="none"
                    stroke="url(#routeGrad)"
                    strokeWidth="3"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 2 }}
                  />
                  {/* Markers */}
                  <circle cx="125" cy="48" r="6" fill="#F97316" />
                  <text x="55" y="34" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                    France (Le Havre)
                  </text>
                  <circle cx="330" cy="96" r="4" fill="#38BDF8" />
                  <text x="338" y="92" fill="#BAE6FD" fontSize="10">
                    Canal de Suez
                  </text>
                  <circle cx="474" cy="184" r="6" fill="#10B981" />
                  <text x="412" y="242" fill="#A7F3D0" fontSize="11" fontWeight="bold">
                    Madagascar (Toamasina)
                  </text>
                </svg>
              </div>

              <div className="relative h-44 rounded-2xl overflow-hidden border border-white/10">
                <Image
                  src="/images/cargo-ship-sea.jpg"
                  alt="Navire porte-conteneurs en route vers Madagascar"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Ship className="size-4 text-sky-400" /> Départs maritimes planifiés
                  </span>
                  <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                    <MapPin className="size-3.5" /> Port de Toamasina
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
