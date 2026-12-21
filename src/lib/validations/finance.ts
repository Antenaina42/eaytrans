import { z } from "zod";
import { InvoiceStatus } from "@/generated/prisma/enums";

export const tariffSchema = z.object({
  name: z.string().min(2, "Nom du tarif requis"),
  description: z.string().optional().nullable(),
  pricePerKg: z.coerce.number().min(0).optional().nullable(),
  pricePerM3: z.coerce.number().min(0).optional().nullable(),
  pickupFee: z.coerce.number().min(0).optional().nullable(),
  extraFee: z.coerce.number().min(0).optional().nullable(),
  discountPercent: z.coerce.number().min(0).max(100).optional().nullable(),
  minimumCharge: z.coerce.number().min(0).optional().nullable(),
  currency: z.enum(["EUR", "MGA"]).default("EUR"),
  billingBasis: z.enum(["WEIGHT", "VOLUME", "MAX"]).default("MAX"),
  isActive: z.boolean().default(true),
  isDefault: z.boolean().default(false),
});

export const invoiceCreateSchema = z.object({
  clientProfileId: z.string().min(1, "Client requis"),
  currency: z.enum(["EUR", "MGA"]).default("EUR"),
  taxRate: z.coerce.number().min(0).max(100).default(0),
  discount: z.coerce.number().min(0).default(0),
  dueDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.nativeEnum(InvoiceStatus).default("SENT"),
  items: z
    .array(
      z.object({
        parcelId: z.string().optional().nullable(),
        description: z.string().min(2),
        quantity: z.coerce.number().int().min(1),
        unitPrice: z.coerce.number().min(0),
      })
    )
    .min(1, "Ajoutez au moins une ligne"),
});

export const paymentCreateSchema = z.object({
  invoiceId: z.string().min(1, "Facture requise"),
  amount: z.coerce.number().positive("Montant > 0 requis"),
  currency: z.enum(["EUR", "MGA"]).default("EUR"),
  method: z.string().min(2, "Mode de paiement requis"),
  reference: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const exchangeRateSchema = z.object({
  fromCurrency: z.string().default("EUR"),
  toCurrency: z.string().default("MGA"),
  rate: z.coerce.number().positive("Taux > 0 requis"),
  effectiveDate: z.string().min(1, "Date d'application requise"),
});
