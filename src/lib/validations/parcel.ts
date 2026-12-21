import { z } from "zod";
import {
  ParcelCategory,
  ParcelStatus,
  ReceptionMode,
} from "@/generated/prisma/enums";

export const pickupSubSchema = z.object({
  address: z.string().min(5, "Adresse de récupération requise"),
  address2: z.string().optional().nullable(),
  postalCode: z.string().min(4, "Code postal requis"),
  city: z.string().min(2, "Ville requise"),
  contactName: z.string().min(2, "Nom du contact requis"),
  contactPhone: z.string().min(8, "Téléphone du contact requis"),
  accessInstructions: z.string().optional().nullable(),
  preferredDate: z.string().optional().nullable(),
  preferredSlot: z.string().optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
});

export const parcelCreateSchema = z
  .object({
    name: z.string().min(2, "Nom du colis requis"),
    description: z.string().min(3, "Description du contenu requise"),
    category: z.nativeEnum(ParcelCategory),
    quantity: z.coerce.number().int().min(1, "Quantité minimale : 1"),
    declaredValue: z.coerce.number().min(0).optional().nullable(),
    declaredCurrency: z.enum(["EUR", "MGA"]).default("EUR"),
    comment: z.string().optional().nullable(),
    lengthCm: z.coerce.number().positive("Longueur > 0 requise"),
    widthCm: z.coerce.number().positive("Largeur > 0 requise"),
    heightCm: z.coerce.number().positive("Hauteur > 0 requise"),
    weightKg: z.coerce.number().positive("Poids > 0 requis"),
    receptionMode: z.nativeEnum(ReceptionMode),
    photoUrls: z.array(z.string()).optional(),
    pickup: pickupSubSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.receptionMode === "HOME_PICKUP" && !data.pickup) {
      ctx.addIssue({
        code: "custom",
        message: "Les informations d'enlèvement à domicile sont requises",
        path: ["pickup"],
      });
    }
  });

export const parcelAdminUpdateSchema = z.object({
  actualLengthCm: z.coerce.number().positive().optional(),
  actualWidthCm: z.coerce.number().positive().optional(),
  actualHeightCm: z.coerce.number().positive().optional(),
  actualWeightKg: z.coerce.number().positive().optional(),
  status: z.nativeEnum(ParcelStatus).optional(),
  comment: z.string().optional().nullable(),
  photoUrl: z.string().optional(),
});
