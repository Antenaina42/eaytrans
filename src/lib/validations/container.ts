import { z } from "zod";
import { ContainerStatus, ContainerType, ShipmentStatus } from "@/generated/prisma/enums";

export const containerCreateSchema = z.object({
  containerNumber: z
    .string()
    .min(4, "Numéro de conteneur requis (ex: MSKU4829102)"),
  type: z.nativeEnum(ContainerType),
  customTypeName: z.string().optional().nullable(),
  capacityM3: z.coerce.number().positive("Capacité en m³ > 0 requise"),
  maxWeightKg: z.coerce.number().positive("Charge utile en kg > 0 requise"),
  innerLengthCm: z.coerce.number().positive().optional().nullable(),
  innerWidthCm: z.coerce.number().positive().optional().nullable(),
  innerHeightCm: z.coerce.number().positive().optional().nullable(),
  departurePort: z.string().optional().nullable(),
  arrivalPort: z.string().optional().nullable(),
  shippingCompany: z.string().optional().nullable(),
  bookingReference: z.string().optional().nullable(),
  plannedDepartureDate: z.string().optional().nullable(),
  plannedArrivalDate: z.string().optional().nullable(),
  alertThreshold50: z.boolean().default(true),
  alertThreshold75: z.boolean().default(true),
  alertThreshold90: z.boolean().default(true),
  alertThresholds: z.array(z.number().min(1).max(100)).optional(),
});

export const containerUpdateSchema = containerCreateSchema.partial().extend({
  status: z.nativeEnum(ContainerStatus).optional(),
});

export const assignParcelsSchema = z.object({
  parcelIds: z.array(z.string().min(1)).min(1, "Sélectionnez au moins un colis"),
});

export const shipmentUpdateSchema = z.object({
  status: z.nativeEnum(ShipmentStatus),
  billOfLading: z.string().optional().nullable(),
  shippingCompany: z.string().optional().nullable(),
  departurePort: z.string().optional().nullable(),
  arrivalPort: z.string().optional().nullable(),
  plannedDepartureDate: z.string().optional().nullable(),
  actualDepartureDate: z.string().optional().nullable(),
  plannedArrivalDate: z.string().optional().nullable(),
  actualArrivalDate: z.string().optional().nullable(),
  title: z.string().optional(),
  description: z.string().optional(),
  location: z.string().optional(),
});
