import { ELIGIBLE_FOR_CONTAINER_STATUSES } from "@/lib/constants";
import { calculateVolumeM3, toNumber } from "@/lib/utils";
import type { ContainerFillMetrics } from "@/types";

export function parseAlertThresholds(raw: unknown): number[] {
  if (Array.isArray(raw)) {
    return raw
      .map((n) => Number(n))
      .filter((n) => Number.isFinite(n) && n > 0 && n <= 100)
      .sort((a, b) => a - b);
  }
  return [50, 75, 90, 100];
}

export function computeContainerMetrics(params: {
  capacityM3: unknown;
  maxWeightKg: unknown;
  usedVolumeM3: unknown;
  usedWeightKg: unknown;
  parcelCount: number;
  alertThreshold50?: boolean;
  alertThreshold75?: boolean;
  alertThreshold90?: boolean;
  alertThresholds?: unknown;
}): ContainerFillMetrics {
  const capacityM3 = Math.max(0.01, toNumber(params.capacityM3, 1));
  const maxWeightKg = Math.max(1, toNumber(params.maxWeightKg, 1));
  const usedVolumeM3 = Math.max(0, toNumber(params.usedVolumeM3, 0));
  const usedWeightKg = Math.max(0, toNumber(params.usedWeightKg, 0));

  const remainingVolumeM3 = Math.max(
    0,
    Number((capacityM3 - usedVolumeM3).toFixed(4))
  );
  const remainingWeightKg = Math.max(
    0,
    Number((maxWeightKg - usedWeightKg).toFixed(2))
  );

  const volumeFillPercent = Math.min(
    100,
    Number(((usedVolumeM3 / capacityM3) * 100).toFixed(1))
  );
  const weightFillPercent = Math.min(
    100,
    Number(((usedWeightKg / maxWeightKg) * 100).toFixed(1))
  );

  let limitingFactor: ContainerFillMetrics["limitingFactor"] = "BALANCED";
  if (weightFillPercent - volumeFillPercent > 10) {
    limitingFactor = "WEIGHT";
  } else if (volumeFillPercent - weightFillPercent > 10) {
    limitingFactor = "VOLUME";
  }

  const thresholds = parseAlertThresholds(params.alertThresholds);
  const activeAlerts: ContainerFillMetrics["activeAlerts"] = [];

  if (weightFillPercent >= 100 && volumeFillPercent < 100) {
    activeAlerts.push({
      level: "WEIGHT_WARNING",
      threshold: 100,
      message: `Charge utile maximale atteinte (${weightFillPercent}%) avant le remplissage volumétrique (${volumeFillPercent}%).`,
    });
  } else if (weightFillPercent >= 85 && weightFillPercent > volumeFillPercent + 15) {
    activeAlerts.push({
      level: "WEIGHT_WARNING",
      message: `Attention : la charge en poids (${weightFillPercent}%) progresse nettement plus vite que le volume (${volumeFillPercent}%).`,
    });
  }

  const maxRatio = Math.max(volumeFillPercent, weightFillPercent);

  const isThresholdEnabled = (t: number) => {
    if (t === 50 && params.alertThreshold50 === false) return false;
    if (t === 75 && params.alertThreshold75 === false) return false;
    if (t === 90 && params.alertThreshold90 === false) return false;
    return true;
  };

  for (const t of [...thresholds].reverse()) {
    if (!isThresholdEnabled(t)) continue;
    if (maxRatio >= t) {
      if (t >= 100) {
        activeAlerts.push({
          level: "CRITICAL",
          threshold: 100,
          message: "Capacité maximale du conteneur atteinte (100%). Clôture recommandée.",
        });
      } else if (t >= 90) {
        activeAlerts.push({
          level: "CRITICAL",
          threshold: t,
          message: `Conteneur presque complet (seuil ${t}% atteint).`,
        });
      } else if (t >= 75) {
        activeAlerts.push({
          level: "WARNING",
          threshold: t,
          message: `Conteneur bien rempli (seuil ${t}% dépassé).`,
        });
      } else {
        activeAlerts.push({
          level: "INFO",
          threshold: t,
          message: `Remplissage en cours (seuil ${t}% atteint).`,
        });
      }
      break;
    }
  }

  return {
    capacityM3,
    maxWeightKg,
    usedVolumeM3: Number(usedVolumeM3.toFixed(4)),
    usedWeightKg: Number(usedWeightKg.toFixed(2)),
    remainingVolumeM3,
    remainingWeightKg,
    volumeFillPercent,
    weightFillPercent,
    parcelCount: params.parcelCount,
    limitingFactor,
    activeAlerts,
  };
}

export function getEffectiveParcelMetrics(parcel: {
  lengthCm?: unknown;
  widthCm?: unknown;
  heightCm?: unknown;
  weightKg?: unknown;
  volumeM3?: unknown;
  actualLengthCm?: unknown;
  actualWidthCm?: unknown;
  actualHeightCm?: unknown;
  actualWeightKg?: unknown;
  actualVolumeM3?: unknown;
}) {
  const actualVol = toNumber(parcel.actualVolumeM3, 0);
  const declaredVol = toNumber(parcel.volumeM3, 0);
  const computedActual = calculateVolumeM3(
    toNumber(parcel.actualLengthCm, 0),
    toNumber(parcel.actualWidthCm, 0),
    toNumber(parcel.actualHeightCm, 0)
  );
  const computedDeclared = calculateVolumeM3(
    toNumber(parcel.lengthCm, 0),
    toNumber(parcel.widthCm, 0),
    toNumber(parcel.heightCm, 0)
  );

  const volumeM3 = actualVol || computedActual || declaredVol || computedDeclared;
  const weightKg =
    toNumber(parcel.actualWeightKg, 0) || toNumber(parcel.weightKg, 0);

  return { volumeM3, weightKg };
}

export function isParcelEligibleForContainer(parcel: {
  status: string;
  hasReception: boolean;
  isAlreadyAssigned: boolean;
}): { ok: boolean; reason?: string } {
  if (parcel.isAlreadyAssigned) {
    return {
      ok: false,
      reason: "Ce colis est déjà affecté à un conteneur (double comptabilisation bloquée).",
    };
  }
  if (parcel.status === "REFUSED" || parcel.status === "CANCELLED") {
    return {
      ok: false,
      reason: "Les colis refusés ou annulés ne peuvent pas être intégrés au groupage.",
    };
  }
  if (!ELIGIBLE_FOR_CONTAINER_STATUSES.includes(parcel.status as any) && !parcel.hasReception) {
    return {
      ok: false,
      reason: "Le colis doit d'abord être réceptionné ou validé.",
    };
  }
  return { ok: true };
}
