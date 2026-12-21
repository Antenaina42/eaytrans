"use client";

import { motion } from "motion/react";
import {
  Boxes,
  Building2,
  Compass,
  Headset,
  Ship,
  Truck,
} from "lucide-react";

const SERVICES = [
  {
    title: "Collecte de colis à domicile",
    description:
      "Enlèvement programmé partout en France métropolitaine avec localisation exacte sur carte, créneau dédié et bon de collecte numérique.",
    icon: Truck,
    accent: "text-orange-600 bg-orange-50 border-orange-200",
  },
  {
    title: "Réception de colis en entrepôt",
    description:
      "Dépôt direct à notre plateforme logistique française avec contrôle d'intégrité, pesée précise, prise de photos et mise en rayon.",
    icon: Building2,
    accent: "text-sky-600 bg-sky-50 border-sky-200",
  },
  {
    title: "Groupage de marchandises",
    description:
      "Optimisation intelligente en conteneur 20' ou 40' High Cube pour mutualiser les coûts tout en respectant strictement volume et charge utile.",
    icon: Boxes,
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200",
  },
  {
    title: "Transport maritime France → Madagascar",
    description:
      "Liaisons régulières depuis les ports français vers Toamasina avec connaissement maritime (Bill of Lading) et manifeste certifié.",
    icon: Ship,
    accent: "text-blue-700 bg-blue-50 border-blue-200",
  },
  {
    title: "Suivi des expéditions",
    description:
      "Historique chronologique authentique à chaque étape : enlèvement, contrôle entrepôt, chargement conteneur, transit, dédouanement et livraison.",
    icon: Compass,
    accent: "text-emerald-600 bg-emerald-50 border-emerald-200",
  },
  {
    title: "Accompagnement logistique",
    description:
      "Devis transparents, facturation en euros ou en ariary selon taux datés, listes de colisage et assistance dédiée pour particuliers et professionnels.",
    icon: Headset,
    accent: "text-cyan-700 bg-cyan-50 border-cyan-200",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="py-20 sm:py-24 bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
              Expertise Maritime &amp; Groupage
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2B5B]">
              Nos services sur mesure
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Une chaîne logistique intégrée pour particuliers, commerçants et
              entreprises expédiant vers Madagascar.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((svc, idx) => {
            const Icon = svc.icon;
            return (
              <motion.div
                key={svc.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="surface-card rounded-2xl p-6 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
              >
                <div
                  className={`inline-flex size-12 items-center justify-center rounded-2xl border mb-5 ${svc.accent}`}
                >
                  <Icon className="size-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0F2B5B] mb-2">
                  {svc.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {svc.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
