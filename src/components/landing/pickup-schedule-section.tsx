import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin, Phone, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatDateRange } from "@/lib/utils";
import { PICKUP_SCHEDULE_STATUS_META } from "@/lib/constants";

export interface PublicScheduleCard {
  id: string;
  title: string;
  city: string;
  postalCode: string | null;
  region: string | null;
  meetingPoint: string;
  collectionDate: string;
  collectionEndDate?: string | null;
  startTime: string;
  endTime: string;
  contactPhone: string | null;
  notes: string | null;
  status: "OPEN" | "FULL" | "COMPLETED" | "CANCELLED";
}

export function PickupScheduleSection({
  schedules,
}: {
  schedules: PublicScheduleCard[];
}) {
  return (
    <section
      id="collectes"
      className="py-20 sm:py-24 bg-[#F8FAFC] border-b border-slate-200/70"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-600">
              <Truck className="size-4" /> Tournées Planifiées en France
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F2B5B]">
              Programme des prochaines collectes
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Nos équipes passent à dates fixes dans plusieurs villes de France. Réservez votre enlèvement directement sur l&apos;une de nos tournées ou saisissez votre adresse lors de la déclaration.
            </p>
          </div>
          <Link
            href="/client/colis/nouveau"
            className={cn(
              buttonVariants({ size: "lg" }),
              "bg-[#0F2B5B] hover:bg-[#0B2249] text-white shrink-0"
            )}
          >
            Déclarer un colis <ArrowRight className="size-4 ml-2" />
          </Link>
        </div>

        {schedules.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
            <Calendar className="size-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              Aucune tournée programmée publiée pour le moment
            </p>
            <p className="text-xs text-slate-500">
              Vous pouvez toujours demander un enlèvement personnalisé à votre adresse depuis votre espace client.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schedules.map((s) => {
              const meta = PICKUP_SCHEDULE_STATUS_META[s.status] || PICKUP_SCHEDULE_STATUS_META.OPEN;
              const dt = new Date(s.collectionDate);
              const endDt = s.collectionEndDate ? new Date(s.collectionEndDate) : null;
              const day = dt.toLocaleDateString("fr-FR", { day: "2-digit" });
              const endDay = endDt ? endDt.toLocaleDateString("fr-FR", { day: "2-digit" }) : null;
              const isRange =
                !!endDt &&
                !Number.isNaN(endDt.getTime()) &&
                (endDt.getDate() !== dt.getDate() ||
                  endDt.getMonth() !== dt.getMonth() ||
                  endDt.getFullYear() !== dt.getFullYear());
              const month = dt.toLocaleDateString("fr-FR", { month: "short" });
              const isOpen = s.status === "OPEN";

              return (
                <div
                  key={s.id}
                  className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-sky-300 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-center justify-center rounded-xl bg-[#0F2B5B] text-white px-3 py-2 min-w-[60px]">
                          <span className="text-base font-extrabold leading-none whitespace-nowrap">
                            {isRange && endDay ? `${day}-${endDay}` : day}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-sky-300 mt-1">
                            {month}
                          </span>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                            <Clock className="size-3.5 text-sky-600" />
                            {s.startTime} — {s.endTime}
                          </div>
                          <h3 className="font-bold text-[#0F2B5B] text-base leading-snug mt-0.5">
                            {s.title}
                          </h3>
                        </div>
                      </div>
                      <Badge variant="outline" className={cn("text-[10px] shrink-0", meta.badgeClass)}>
                        {isOpen ? "Ouvert" : meta.label}
                      </Badge>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-1.5">
                      <div className="text-xs font-bold text-[#0F2B5B] flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-[#F97316] shrink-0" />
                        {s.city}
                        {s.postalCode ? ` (${s.postalCode})` : ""}
                        {s.region ? ` • ${s.region}` : ""}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {s.meetingPoint}
                      </p>
                    </div>

                    {s.notes && (
                      <p className="text-xs text-slate-500 leading-relaxed">{s.notes}</p>
                    )}

                    {s.contactPhone && (
                      <div className="text-xs text-slate-600 flex items-center gap-1.5">
                        <Phone className="size-3.5 text-emerald-600" />
                        <span>Info collecte : {s.contactPhone}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-500">
                      {formatDateRange(s.collectionDate, s.collectionEndDate)}
                    </span>
                    <Link
                      href={`/client/colis/nouveau?scheduleId=${s.id}`}
                      className={cn(
                        buttonVariants({ size: "sm" }),
                        isOpen
                          ? "bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold"
                          : "bg-slate-200 text-slate-500 pointer-events-none text-xs"
                      )}
                    >
                      {isOpen ? "Réserver sur cette collecte" : "Complet"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
