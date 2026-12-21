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

// Geographic projection covering Western Europe, Mediterranean, Africa, Red Sea, Arabian Peninsula & Madagascar
const LON_MIN = -18;
const LON_MAX = 62;
const LAT_MIN = -36;
const LAT_MAX = 59;
const MAP_W = 640;
const MAP_H = 420;

function proj([lon, lat]: [number, number]): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * MAP_W;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * MAP_H;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function toPolygonPath(coords: [number, number][]): string {
  return (
    coords
      .map((pt, i) => {
        const [x, y] = proj(pt);
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ") + " Z"
  );
}

function toSmoothRoutePath(coords: [number, number][]): string {
  const pts = coords.map(proj);
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const xc = ((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1);
    const yc = ((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1);
    d += ` Q ${pts[i][0]} ${pts[i][1]}, ${xc} ${yc}`;
  }
  const last = pts[pts.length - 1];
  d += ` T ${last[0]} ${last[1]}`;
  return d;
}

// Authentic geographic coastlines (lon, lat)
const UK_COORDS: [number, number][] = [
  [-5.6, 50.1],
  [-3.2, 51.3],
  [-4.9, 51.9],
  [-4.5, 53.3],
  [-3.2, 54.6],
  [-5.6, 56.6],
  [-5.0, 58.5],
  [-2.0, 57.6],
  [-2.8, 56.1],
  [-1.3, 54.6],
  [0.2, 53.2],
  [1.7, 52.6],
  [1.3, 51.1],
  [-1.6, 50.6],
];

const IRELAND_COORDS: [number, number][] = [
  [-10.2, 51.6],
  [-9.8, 53.9],
  [-6.2, 55.2],
  [-6.1, 52.2],
  [-8.5, 51.5],
];

const EUROPE_COORDS: [number, number][] = [
  [-9.3, 38.7],
  [-8.9, 41.9],
  [-9.2, 43.1],
  [-1.8, 43.4],
  [-1.2, 46.2],
  [-4.7, 48.3],
  [-1.9, 48.6],
  [0.1, 49.5], // Le Havre
  [2.1, 51.0],
  [4.8, 52.8],
  [8.6, 54.1],
  [10.8, 54.4],
  [14.2, 54.0],
  [21.0, 55.2],
  [30.0, 57.0],
  [44.0, 57.0],
  [46.0, 44.0],
  [39.0, 46.8],
  [33.5, 44.5],
  [29.0, 41.2],
  [26.2, 40.2],
  [23.7, 37.9],
  [22.4, 36.4],
  [20.2, 39.2],
  [18.4, 40.2],
  [16.2, 38.2],
  [15.6, 40.0],
  [12.3, 41.8],
  [13.8, 45.6],
  [10.0, 44.3],
  [7.4, 43.7],
  [5.4, 43.3], // Marseille
  [3.2, 42.4],
  [2.2, 41.4],
  [-0.4, 38.3],
  [-5.6, 36.0], // Gibraltar
  [-7.5, 37.0],
];

const FRANCE_HIGHLIGHT: [number, number][] = [
  [-4.7, 48.3],
  [-1.9, 48.6],
  [0.1, 49.5],
  [2.5, 51.0],
  [6.0, 49.5],
  [8.2, 49.0],
  [7.5, 47.6],
  [6.1, 46.2],
  [7.4, 43.7],
  [5.4, 43.3],
  [3.2, 42.4],
  [-1.8, 43.4],
  [-1.2, 46.2],
];

const ITALY_ISLANDS: [number, number][][] = [
  [
    [12.4, 38.0],
    [15.6, 38.2],
    [15.1, 36.7],
    [13.2, 37.4],
  ],
  [
    [8.2, 41.2],
    [9.6, 41.0],
    [9.5, 39.0],
    [8.4, 39.1],
  ],
  [
    [8.6, 42.5],
    [9.5, 42.9],
    [9.3, 41.4],
    [8.8, 41.6],
  ],
];

const AFRICA_COORDS: [number, number][] = [
  [-5.6, 35.8], // Tanger
  [3.0, 36.8], // Alger
  [10.8, 37.1], // Tunis
  [11.6, 33.2],
  [15.2, 32.1],
  [20.1, 32.3], // Benghazi
  [25.2, 31.6],
  [32.3, 31.2], // Port-Saïd / Suez
  [34.6, 28.1],
  [38.2, 21.8],
  [41.2, 15.6],
  [43.4, 12.6], // Bab-el-Mandeb
  [51.3, 11.9], // Cap Guardafui
  [48.8, 4.8],
  [41.6, -1.6],
  [39.7, -4.1], // Mombasa
  [39.3, -6.8],
  [40.6, -10.8],
  [40.7, -15.2],
  [35.0, -19.8],
  [35.5, -23.9],
  [32.6, -26.0],
  [28.0, -33.0],
  [20.0, -34.8], // Cap des Aiguilles
  [18.3, -33.9], // Cape Town
  [14.9, -26.2],
  [11.8, -16.8],
  [13.2, -8.8],
  [9.4, 0.4],
  [9.1, 4.0],
  [3.4, 6.4],
  [-4.0, 5.2],
  [-7.7, 4.4],
  [-13.3, 8.5],
  [-17.5, 14.7], // Dakar
  [-16.2, 21.0],
  [-13.2, 27.2],
  [-9.6, 30.4],
  [-7.6, 33.6],
];

const ARABIA_COORDS: [number, number][] = [
  [32.5, 30.0],
  [34.2, 31.3],
  [35.9, 36.6],
  [42.0, 38.0],
  [52.0, 36.0],
  [60.0, 30.0],
  [61.5, 25.2],
  [56.5, 25.6],
  [59.8, 22.5],
  [54.2, 17.0],
  [45.1, 12.8],
  [43.4, 12.6],
  [40.4, 18.2],
  [38.8, 22.0],
  [34.8, 29.5],
];

const MADAGASCAR_COORDS: [number, number][] = [
  [49.3, -11.9], // Cap d'Ambre
  [50.2, -14.3],
  [50.0, -15.6],
  [49.4, -18.15], // Toamasina
  [48.5, -20.8],
  [47.5, -23.6],
  [47.0, -25.1], // Tolagnaro
  [45.2, -25.6],
  [43.7, -23.4],
  [43.3, -21.8],
  [44.3, -20.2],
  [44.4, -17.5],
  [46.3, -15.7],
  [47.8, -13.7],
];

// Real maritime sea route (never cuts over land)
const MARITIME_ROUTE: [number, number][] = [
  [0.1, 49.5], // Port du Havre
  [-4.9, 48.8], // Manche Ouest
  [-9.5, 43.8], // Cap Finisterre
  [-9.6, 36.6], // Cap Saint-Vincent
  [-5.6, 35.95], // Détroit de Gibraltar
  [4.8, 38.2], // Bassin Méditerranée (Axe Marseille)
  [12.0, 36.8], // Détroit de Sicile
  [24.0, 34.0], // Méditerranée Orientale
  [32.3, 31.2], // Port-Saïd / Canal de Suez
  [33.8, 27.6], // Golfe de Suez
  [38.6, 20.8], // Mer Rouge
  [43.35, 12.6], // Détroit de Bab-el-Mandeb
  [52.0, 12.0], // Cap Guardafui / Océan Indien
  [53.8, 0.5], // Océan Indien Équatorial
  [52.2, -11.5], // Nord Océan Indien / Cap d'Ambre
  [49.4, -18.15], // Port de Toamasina
];

// Secondary feeder arc from Port de Marseille joining main Med corridor
const MARSEILLE_FEEDER: [number, number][] = [
  [5.4, 43.3], // Port de Marseille
  [5.0, 40.5],
  [4.8, 38.2],
];

const routePathD = toSmoothRoutePath(MARITIME_ROUTE);
const marseilleFeedD = toSmoothRoutePath(MARSEILLE_FEEDER);

const [lehavreX, lehavreY] = proj([0.1, 49.5]);
const [marseilleX, marseilleY] = proj([5.4, 43.3]);
const [suezX, suezY] = proj([32.3, 30.6]);
const [toamasinaX, toamasinaY] = proj([49.4, -18.15]);

export function DestinationSection() {
  return (
    <section className="py-20 sm:py-24 bg-[#091B3A] text-white overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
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

          <div className="lg:col-span-7 space-y-5">
            {/* Realistic Geographic Maritime Trajectory Map */}
            <div className="rounded-3xl border border-white/15 bg-[#0D2550] p-4 sm:p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between text-xs text-sky-200">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Compass className="size-4 text-sky-400" /> Trajet maritime France → Océan Indien
                </span>
                <span className="text-slate-400">Gibraltar • Suez • Océan Indien</span>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#07152E]">
                <svg
                  viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Carte du trajet maritime réel France vers Madagascar via Canal de Suez"
                >
                  <defs>
                    <radialGradient id="seaGlow" cx="55%" cy="45%" r="70%">
                      <stop offset="0%" stopColor="#0C2A58" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#061228" stopOpacity="1" />
                    </radialGradient>
                    <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#F97316" />
                      <stop offset="48%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>

                  <rect width={MAP_W} height={MAP_H} fill="url(#seaGlow)" />

                  {/* Latitude / Longitude Graticule */}
                  <g stroke="rgba(148,163,184,0.08)" strokeWidth="1" strokeDasharray="3 3">
                    {[-20, 0, 20, 40].map((lat) => {
                      const [, y] = proj([0, lat]);
                      return <line key={lat} x1="0" y1={y} x2={MAP_W} y2={y} />;
                    })}
                    {[0, 20, 40].map((lon) => {
                      const [x] = proj([lon, 0]);
                      return <line key={lon} x1={x} y1="0" x2={x} y2={MAP_H} />;
                    })}
                  </g>

                  {/* Landmasses */}
                  <g fill="rgba(226, 232, 240, 0.1)" stroke="rgba(148, 163, 184, 0.25)" strokeWidth="1">
                    <path d={toPolygonPath(EUROPE_COORDS)} />
                    <path d={toPolygonPath(UK_COORDS)} />
                    <path d={toPolygonPath(IRELAND_COORDS)} />
                    {ITALY_ISLANDS.map((isl, idx) => (
                      <path key={idx} d={toPolygonPath(isl)} />
                    ))}
                    <path d={toPolygonPath(AFRICA_COORDS)} />
                    <path d={toPolygonPath(ARABIA_COORDS)} />
                  </g>

                  {/* Highlighted France Origin */}
                  <path
                    d={toPolygonPath(FRANCE_HIGHLIGHT)}
                    fill="rgba(249, 115, 22, 0.22)"
                    stroke="#FB923C"
                    strokeWidth="1.3"
                  />

                  {/* Highlighted Madagascar Destination */}
                  <path
                    d={toPolygonPath(MADAGASCAR_COORDS)}
                    fill="rgba(16, 185, 129, 0.28)"
                    stroke="#10B981"
                    strokeWidth="1.6"
                  />

                  {/* Dashed baseline route + Marseille feeder */}
                  <path
                    d={marseilleFeedD}
                    fill="none"
                    stroke="rgba(251, 146, 60, 0.45)"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                  />
                  <path
                    d={routePathD}
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.25)"
                    strokeWidth="3.5"
                    strokeDasharray="6 5"
                  />

                  {/* Animated gradient sea trajectory */}
                  <motion.path
                    d={routePathD}
                    fill="none"
                    stroke="url(#routeGrad)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 2.2, ease: "easeInOut" }}
                  />

                  {/* Port Markers */}
                  {/* Le Havre */}
                  <circle cx={lehavreX} cy={lehavreY} r="9" fill="rgba(249,115,22,0.22)" />
                  <circle cx={lehavreX} cy={lehavreY} r="4.5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1.2" />
                  <text x={lehavreX - 42} y={lehavreY - 12} fill="#FFFFFF" fontSize="11" fontWeight="700">
                    France (Le Havre)
                  </text>

                  {/* Marseille */}
                  <circle cx={marseilleX} cy={marseilleY} r="3.5" fill="#FB923C" stroke="#FFFFFF" strokeWidth="1" />
                  <text x={marseilleX + 8} y={marseilleY - 5} fill="#FED7AA" fontSize="9.5" fontWeight="600">
                    Marseille
                  </text>

                  {/* Suez Canal */}
                  <circle cx={suezX} cy={suezY} r="4" fill="#38BDF8" stroke="#07152E" strokeWidth="1" />
                  <text x={suezX + 9} y={suezY + 3} fill="#BAE6FD" fontSize="10" fontWeight="600">
                    Canal de Suez
                  </text>

                  {/* Madagascar Toamasina */}
                  <circle cx={toamasinaX} cy={toamasinaY} r="10" fill="rgba(16,185,129,0.25)" />
                  <circle cx={toamasinaX} cy={toamasinaY} r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
                  <text x={toamasinaX - 96} y={toamasinaY + 46} fill="#A7F3D0" fontSize="11" fontWeight="700">
                    Madagascar (Toamasina)
                  </text>
                </svg>
              </div>

              <div className="relative h-40 sm:h-44 rounded-2xl overflow-hidden border border-white/10">
                <Image
                  src="/images/cargo-ship-sea.jpg"
                  alt="Navire porte-conteneurs EAY Trans en route vers Madagascar"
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
