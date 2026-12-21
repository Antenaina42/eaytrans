"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ClipboardCheck, Container, PackagePlus, Truck } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Déclarez vos colis",
    description:
      "Renseignez le contenu, les dimensions (L × l × h) et le poids depuis votre espace client. Le volume en m³ est calculé instantanément.",
    icon: PackagePlus,
  },
  {
    num: "02",
    title: "Choisissez le mode de réception",
    description:
      "Optez pour l'enlèvement à votre adresse en France (selon nos programmes de collecte ou votre créneau souhaité) ou déposez directement vos marchandises dans notre entrepôt.",
    icon: Truck,
  },
  {
    num: "03",
    title: "Réception, contrôle et enregistrement",
    description:
      "Nos agents pèsent, mesurent et photographient chaque colis à son arrivée au hub français et génèrent votre bon de réception officiel.",
    icon: ClipboardCheck,
  },
  {
    num: "04",
    title: "Groupage et expédition vers Madagascar",
    description:
      "Vos colis validés sont regroupés dans un conteneur maritime sécurisé jusqu'au départ de France et suivis jusqu'à la remise finale à Madagascar.",
    icon: Container,
  },
];

export function HowItWorksSection() {
  return (
    <section id="fonctionnement" className="py-20 sm:py-24 bg-white border-b border-slate-200/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
            Processus Logistique Maîtrisé
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2B5B]">
            Comment ça marche ?
          </h2>
          <p className="text-slate-600 text-base sm:text-lg">
            Un circuit fluide en 4 étapes claires, de la déclaration en ligne
            jusqu&apos;à l&apos;arrivée au port de Madagascar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="relative rounded-2xl border border-slate-200 bg-slate-50/60 p-6 hover:bg-white hover:shadow-lg hover:border-sky-200 transition-all group"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-[#0F2B5B] text-white group-hover:bg-sky-500 transition-colors shadow-sm">
                    <Icon className="size-6" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-sky-100 transition-colors">
                    {step.num}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F2B5B] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Visual Warehouse & Preparation Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 shadow-sm group">
            <Image
              src="/images/parcel-preparation.jpg"
              alt="Contrôle et étiquetage QR des colis avant exportation"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091B3A]/90 via-[#091B3A]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="inline-block rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                Contrôle physique certifié
              </span>
              <h3 className="text-lg font-bold">
                Pesée, cubage réel et traçabilité par QR Code
              </h3>
            </div>
          </div>

          <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 shadow-sm group">
            <Image
              src="/images/warehouse-france.jpg"
              alt="Entrepôt logistique moderne en France"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091B3A]/90 via-[#091B3A]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <span className="inline-block rounded-full bg-sky-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                Plateforme France
              </span>
              <h3 className="text-lg font-bold">
                Stockage temporaire sécurisé avant mise en conteneur
              </h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
