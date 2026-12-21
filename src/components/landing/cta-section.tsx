"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, PhoneCall } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CtaSection() {
  return (
    <section className="py-20 bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl maritime-gradient p-8 sm:p-14 text-white shadow-2xl"
        >
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
                Prêt pour votre prochaine expédition ?
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Expédiez vos colis vers Madagascar avec une visibilité totale.
              </h2>
              <p className="text-slate-200 text-base">
                Ouvrez votre compte en quelques secondes, déclarez vos marchandises et suivez chaque étape jusqu&apos;à la remise finale.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/inscription"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 px-6 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold rounded-xl shadow-lg"
                )}
              >
                Créer mon compte client
                <ArrowRight className="size-4 ml-1" />
              </Link>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 px-6 border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white rounded-xl"
                )}
              >
                <PhoneCall className="size-4 mr-1.5" /> Parler à un conseiller
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
