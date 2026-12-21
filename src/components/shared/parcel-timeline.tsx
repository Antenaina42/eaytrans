import { CheckCircle2, Circle, Clock, XCircle } from "lucide-react";
import { PARCEL_STATUS_META, PARCEL_TIMELINE_STEPS } from "@/lib/constants";
import { cn, formatDateTime } from "@/lib/utils";
import type { ParcelStatus } from "@/types";

export interface StatusHistoryItem {
  id: string;
  status: ParcelStatus;
  comment: string | null;
  agentName: string | null;
  createdAt: string | Date;
}

export function ParcelTrackingTimeline({
  currentStatus,
  history,
}: {
  currentStatus: ParcelStatus;
  history: StatusHistoryItem[];
}) {
  const currentMeta = PARCEL_STATUS_META[currentStatus];
  const isRejectedOrCancelled =
    currentStatus === "REFUSED" || currentStatus === "CANCELLED";

  return (
    <div className="space-y-6">
      {isRejectedOrCancelled && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <XCircle className="size-5 text-red-600 shrink-0" />
          <div>
            <div className="font-semibold">{currentMeta.label}</div>
            <div className="text-xs text-red-700">{currentMeta.description}</div>
          </div>
        </div>
      )}

      {/* Horizontal visual milestone stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {PARCEL_TIMELINE_STEPS.map((step) => {
          const stepIdx = PARCEL_STATUS_META[step.status].stepIndex;
          const reached = !isRejectedOrCancelled && currentMeta.stepIndex >= stepIdx;
          const isCurrent =
            !isRejectedOrCancelled && currentMeta.stepIndex === stepIdx;
          const matchedHistory = history.find((h) => h.status === step.status);

          return (
            <div
              key={step.status}
              className={cn(
                "rounded-xl border p-3 transition-all",
                isCurrent
                  ? "border-sky-500 bg-sky-50/80 shadow-sm"
                  : reached
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-slate-200 bg-white opacity-70"
              )}
            >
              <div className="flex items-center gap-2 mb-1.5">
                {reached ? (
                  <CheckCircle2
                    className={cn(
                      "size-4 shrink-0",
                      isCurrent ? "text-sky-600" : "text-emerald-600"
                    )}
                  />
                ) : (
                  <Circle className="size-4 text-slate-300 shrink-0" />
                )}
                <span className="text-xs font-semibold text-[#0F2B5B] leading-tight">
                  {step.label}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {matchedHistory ? formatDateTime(matchedHistory.createdAt) : reached ? "Validé" : "En attente"}
              </p>
            </div>
          );
        })}
      </div>

      {/* Detailed chronological log */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Historique réel des opérations enregistrées
        </h4>
        <div className="relative pl-6 space-y-4 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
          {history.map((entry, idx) => (
            <div key={entry.id} className="relative">
              <span
                className={cn(
                  "absolute -left-6 top-1 flex size-5 items-center justify-center rounded-full border",
                  idx === 0
                    ? "bg-[#0F2B5B] border-[#0F2B5B] text-white"
                    : "bg-white border-slate-300 text-slate-500"
                )}
              >
                <Clock className="size-3" />
              </span>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F2B5B]">
                    {PARCEL_STATUS_META[entry.status]?.label ?? entry.status}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </div>
                {entry.comment && (
                  <p className="text-xs text-slate-600 mt-1">{entry.comment}</p>
                )}
                {entry.agentName && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Opérateur : {entry.agentName}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
