"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Box,
  Building2,
  Calculator,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  MapPin,
  PackageCheck,
  Truck,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { ParcelCategory, ReceptionMode } from "@/generated/prisma/enums";
import { PARCEL_CATEGORY_META, PICKUP_TIME_SLOTS } from "@/lib/constants";
import { calculateVolumeM3, formatCurrency, formatDateRange, formatVolume } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const formSchema = z
  .object({
    name: z.string().min(2, "Nom du colis requis"),
    description: z.string().min(3, "Description du contenu requise"),
    category: z.nativeEnum(ParcelCategory),
    quantity: z.number().int().min(1, "Quantité minimale : 1"),
    declaredValue: z.number().min(0).optional(),
    declaredCurrency: z.enum(["EUR", "MGA"]),
    comment: z.string().optional(),
    lengthCm: z.number().positive("Longueur > 0 cm requise"),
    widthCm: z.number().positive("Largeur > 0 cm requise"),
    heightCm: z.number().positive("Hauteur > 0 cm requise"),
    weightKg: z.number().positive("Poids > 0 kg requis"),
    receptionMode: z.nativeEnum(ReceptionMode),
    pickupAddress: z.string().optional(),
    pickupAddress2: z.string().optional(),
    pickupPostalCode: z.string().optional(),
    pickupCity: z.string().optional(),
    pickupContactName: z.string().optional(),
    pickupContactPhone: z.string().optional(),
    pickupAccessInstructions: z.string().optional(),
    pickupPreferredDate: z.string().optional(),
    pickupPreferredSlot: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.receptionMode === "HOME_PICKUP") {
      if (!data.pickupAddress || data.pickupAddress.trim().length < 5) {
        ctx.addIssue({
          code: "custom",
          message: "Adresse complète requise pour l'enlèvement",
          path: ["pickupAddress"],
        });
      }
      if (!data.pickupPostalCode || data.pickupPostalCode.trim().length < 4) {
        ctx.addIssue({
          code: "custom",
          message: "Code postal requis",
          path: ["pickupPostalCode"],
        });
      }
      if (!data.pickupCity || data.pickupCity.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          message: "Ville requise",
          path: ["pickupCity"],
        });
      }
      if (!data.pickupContactName || data.pickupContactName.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          message: "Nom du contact requis",
          path: ["pickupContactName"],
        });
      }
      if (!data.pickupContactPhone || data.pickupContactPhone.trim().length < 8) {
        ctx.addIssue({
          code: "custom",
          message: "Téléphone du contact requis",
          path: ["pickupContactPhone"],
        });
      }
    }
  });

type FormValues = z.infer<typeof formSchema>;

export interface WarehouseDropInfo {
  name: string;
  address: string;
  openingHours: string;
  instructions: string;
}

export interface IndicativeTariff {
  name: string;
  pricePerKg: number | null;
  pricePerM3: number | null;
  pickupFee: number | null;
  minimumCharge: number | null;
  billingBasis: string;
}

export interface PublicPickupScheduleOption {
  id: string;
  title: string;
  city: string;
  postalCode: string | null;
  meetingPoint: string;
  collectionDate: string;
  collectionEndDate?: string | null;
  startTime: string;
  endTime: string;
}

export function NewParcelForm({
  defaultContactName,
  defaultContactPhone,
  defaultAddress,
  defaultPostalCode,
  defaultCity,
  warehouseInfo,
  defaultTariff,
  pickupSchedules = [],
  preselectedScheduleId = null,
}: {
  defaultContactName: string;
  defaultContactPhone: string;
  defaultAddress: string;
  defaultPostalCode: string;
  defaultCity: string;
  warehouseInfo: WarehouseDropInfo;
  defaultTariff: IndicativeTariff | null;
  pickupSchedules?: PublicPickupScheduleOption[];
  preselectedScheduleId?: string | null;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    preselectedScheduleId
  );

  const initialSchedule = preselectedScheduleId
    ? pickupSchedules.find((s) => s.id === preselectedScheduleId)
    : undefined;

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "OTHER",
      quantity: 1,
      declaredValue: 0,
      declaredCurrency: "EUR",
      comment: "",
      lengthCm: 60,
      widthCm: 40,
      heightCm: 40,
      weightKg: 15,
      receptionMode: "HOME_PICKUP",
      pickupAddress: defaultAddress,
      pickupAddress2: "",
      pickupPostalCode: initialSchedule?.postalCode || defaultPostalCode,
      pickupCity: initialSchedule?.city || defaultCity,
      pickupContactName: defaultContactName,
      pickupContactPhone: defaultContactPhone,
      pickupAccessInstructions: "",
      pickupPreferredDate: initialSchedule
        ? new Date(initialSchedule.collectionDate).toISOString().slice(0, 10)
        : "",
      pickupPreferredSlot: initialSchedule
        ? `${initialSchedule.startTime} - ${initialSchedule.endTime}`
        : PICKUP_TIME_SLOTS[1],
    },
  });

  const lengthCm = watch("lengthCm");
  const widthCm = watch("widthCm");
  const heightCm = watch("heightCm");
  const weightKg = watch("weightKg");
  const receptionMode = watch("receptionMode");

  const applySchedule = (sched: PublicPickupScheduleOption) => {
    setSelectedScheduleId(sched.id);
    setValue("pickupCity", sched.city);
    if (sched.postalCode) setValue("pickupPostalCode", sched.postalCode);
    setValue(
      "pickupPreferredDate",
      new Date(sched.collectionDate).toISOString().slice(0, 10)
    );
    setValue("pickupPreferredSlot", `${sched.startTime} - ${sched.endTime}`);
    toast.success(`Programme sélectionné : ${sched.title}`);
  };

  const volumeM3 = useMemo(
    () => calculateVolumeM3(lengthCm, widthCm, heightCm),
    [lengthCm, widthCm, heightCm]
  );

  const estimatedCost = useMemo(() => {
    if (!defaultTariff || volumeM3 <= 0 || !weightKg) return null;
    const wCost = weightKg * (defaultTariff.pricePerKg ?? 0);
    const vCost = volumeM3 * (defaultTariff.pricePerM3 ?? 0);
    let base = vCost;
    if (defaultTariff.billingBasis === "WEIGHT") base = wCost;
    else if (defaultTariff.billingBasis === "MAX") base = Math.max(wCost, vCost);
    base = Math.max(base, defaultTariff.minimumCharge ?? 0);
    const pickupFee =
      receptionMode === "HOME_PICKUP" ? defaultTariff.pickupFee ?? 0 : 0;
    return base + pickupFee;
  }, [defaultTariff, volumeM3, weightKg, receptionMode]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "parcels");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'envoi de la photo.");
      } else {
        setPhotoUrls((prev) => [...prev, data.url]);
        toast.success("Photo téléversée !");
      }
    } catch {
      toast.error("Erreur réseau lors de l'upload.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        name: values.name,
        description: values.description,
        category: values.category,
        quantity: values.quantity,
        declaredValue: values.declaredValue || null,
        declaredCurrency: values.declaredCurrency,
        comment: values.comment || null,
        lengthCm: values.lengthCm,
        widthCm: values.widthCm,
        heightCm: values.heightCm,
        weightKg: values.weightKg,
        receptionMode: values.receptionMode,
        photoUrls,
        ...(values.receptionMode === "HOME_PICKUP"
          ? {
              pickup: {
                address: values.pickupAddress,
                address2: values.pickupAddress2,
                postalCode: values.pickupPostalCode,
                city: values.pickupCity,
                contactName: values.pickupContactName,
                contactPhone: values.pickupContactPhone,
                accessInstructions: values.pickupAccessInstructions,
                preferredDate: values.pickupPreferredDate || null,
                preferredSlot: values.pickupPreferredSlot || null,
              },
            }
          : {}),
      };

      const res = await fetch("/api/parcels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Impossible d'enregistrer le colis.");
        setSubmitting(false);
        return;
      }

      toast.success(`Colis ${data.reference} déclaré avec succès !`);
      router.push(`/client/colis/${data.id}`);
      router.refresh();
    } catch {
      toast.error("Erreur réseau lors de l'envoi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Section 1: Informations générales */}
      <div className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b pb-3.5">
          <Box className="size-5 text-sky-500" />
          <h2 className="text-lg font-bold text-[#0F2B5B]">
            1. Informations générales du colis
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nom / Désignation du colis *</Label>
            <Input
              id="name"
              placeholder="Ex: Lot matériel électronique & vêtements"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Catégorie de marchandise *</Label>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(val) => field.onChange(val as ParcelCategory)}
                >
                  <SelectTrigger className="w-full h-9 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(PARCEL_CATEGORY_META) as ParcelCategory[]).map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {PARCEL_CATEGORY_META[cat]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Description détaillée du contenu *</Label>
          <Textarea
            id="description"
            rows={3}
            placeholder="Listez les articles contenus dans le colis (utile pour la douane et le contrôle)..."
            {...register("description")}
          />
          {errors.description && (
            <p className="text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="quantity">Quantité (nombre d&apos;unités/cartons) *</Label>
            <Input
              id="quantity"
              type="number"
              min={1}
              {...register("quantity", { valueAsNumber: true })}
            />
            {errors.quantity && (
              <p className="text-xs text-red-600">{errors.quantity.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="declaredValue">Valeur déclarée</Label>
            <Input
              id="declaredValue"
              type="number"
              step="0.01"
              min={0}
              {...register("declaredValue", { valueAsNumber: true })}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Devise</Label>
            <Controller
              name="declaredCurrency"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(v) => field.onChange(v as "EUR" | "MGA")}
                >
                  <SelectTrigger className="w-full h-9 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EUR">Euro (€)</SelectItem>
                    <SelectItem value="MGA">Ariary (Ar)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="comment">Commentaire complémentaire</Label>
            <Input
              id="comment"
              placeholder="Colis fragile, mentions particulières..."
              {...register("comment")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Photo du colis (optionnel)</Label>
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-[#0F2B5B] hover:bg-sky-50 transition-colors">
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Camera className="size-4 text-sky-600" />
                )}
                <span>{uploading ? "Envoi..." : "Ajouter une photo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photoUrls.length > 0 && (
                <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                  <Upload className="size-3.5" /> {photoUrls.length} photo(s)
                </span>
              )}
            </div>
            {photoUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {photoUrls.map((url) => (
                  <img
                    key={url}
                    src={url}
                    alt="Aperçu colis"
                    className="size-16 rounded-lg object-cover border"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Dimensions & calcul automatique du volume */}
      <div className="surface-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b pb-3.5">
          <Calculator className="size-5 text-sky-500" />
          <h2 className="text-lg font-bold text-[#0F2B5B]">
            2. Dimensions, poids et calcul du volume
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="lengthCm">Longueur (cm) *</Label>
            <Input
              id="lengthCm"
              type="number"
              step="0.5"
              min={1}
              {...register("lengthCm", { valueAsNumber: true })}
            />
            {errors.lengthCm && (
              <p className="text-xs text-red-600">{errors.lengthCm.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="widthCm">Largeur (cm) *</Label>
            <Input
              id="widthCm"
              type="number"
              step="0.5"
              min={1}
              {...register("widthCm", { valueAsNumber: true })}
            />
            {errors.widthCm && (
              <p className="text-xs text-red-600">{errors.widthCm.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="heightCm">Hauteur (cm) *</Label>
            <Input
              id="heightCm"
              type="number"
              step="0.5"
              min={1}
              {...register("heightCm", { valueAsNumber: true })}
            />
            {errors.heightCm && (
              <p className="text-xs text-red-600">{errors.heightCm.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="weightKg">Poids total (kg) *</Label>
            <Input
              id="weightKg"
              type="number"
              step="0.1"
              min={0.1}
              {...register("weightKg", { valueAsNumber: true })}
            />
            {errors.weightKg && (
              <p className="text-xs text-red-600">{errors.weightKg.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-gradient-to-r from-[#091B3A] to-[#0F2B5B] text-white p-5">
          <div>
            <div className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
              Volume calculé automatiquement (L × l × H / 1 000 000)
            </div>
            <div className="text-3xl font-extrabold mt-1">
              {formatVolume(volumeM3)}
            </div>
            <p className="text-[11px] text-slate-300 mt-1">
              Ces mesures pourront être ajustées après contrôle physique à l&apos;entrepôt.
            </p>
          </div>
          {estimatedCost !== null && defaultTariff && (
            <div className="sm:border-l sm:border-white/15 sm:pl-5 flex flex-col justify-center">
              <div className="text-xs uppercase tracking-wider text-orange-300 font-semibold">
                Estimation indicative ({defaultTariff.name})
              </div>
              <div className="text-2xl font-extrabold text-[#F97316] mt-1">
                {formatCurrency(estimatedCost, "EUR")}
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Inclut {receptionMode === "HOME_PICKUP" ? "l'enlèvement à domicile" : "le dépôt en entrepôt"}.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Mode de réception */}
      <div className="surface-card rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-2.5 border-b pb-3.5">
          <Truck className="size-5 text-sky-500" />
          <h2 className="text-lg font-bold text-[#0F2B5B]">
            3. Mode de réception du colis en France
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setValue("receptionMode", "HOME_PICKUP")}
            className={cn(
              "rounded-2xl border-2 p-5 text-left transition-all flex items-start gap-3.5",
              receptionMode === "HOME_PICKUP"
                ? "border-sky-500 bg-sky-50/70 shadow-sm"
                : "border-slate-200 bg-white hover:border-slate-300"
            )}
          >
            <div
              className={cn(
                "flex size-10 items-center justify-center rounded-xl shrink-0",
                receptionMode === "HOME_PICKUP"
                  ? "bg-[#0F2B5B] text-white"
                  : "bg-slate-100 text-slate-600"
              )}
            >
              <MapPin className="size-5" />
            </div>
            <div>
              <div className="font-bold text-[#0F2B5B] flex items-center gap-2">
                Option 1 : Enlèvement à domicile
                {receptionMode === "HOME_PICKUP" && (
                  <CheckCircle2 className="size-4 text-sky-600" />
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Saisissez votre adresse en France et choisissez votre date souhaitée. Notre équipe organise la collecte sur créneau horaire.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setValue("receptionMode", "WAREHOUSE_DROP")}
            className={cn(
              "rounded-2xl border-2 p-5 text-left transition-all flex items-start gap-3.5",
              receptionMode === "WAREHOUSE_DROP"
                ? "border-sky-500 bg-sky-50/70 shadow-sm"
                : "border-slate-200 bg-white hover:border-slate-300"
            )}
          >
            <div
              className={cn(
                "flex size-10 items-center justify-center rounded-xl shrink-0",
                receptionMode === "WAREHOUSE_DROP"
                  ? "bg-[#0F2B5B] text-white"
                  : "bg-slate-100 text-slate-600"
              )}
            >
              <Building2 className="size-5" />
            </div>
            <div>
              <div className="font-bold text-[#0F2B5B] flex items-center gap-2">
                Option 2 : Dépôt à l&apos;entrepôt
                {receptionMode === "WAREHOUSE_DROP" && (
                  <CheckCircle2 className="size-4 text-sky-600" />
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Déposez directement votre colis dans notre entrepôt avec votre numéro de référence généré immédiatement.
              </p>
            </div>
          </button>
        </div>

        {receptionMode === "HOME_PICKUP" ? (
          <div className="space-y-5 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="pickupAddress">Adresse complète en France *</Label>
                <Input
                  id="pickupAddress"
                  placeholder="42 Rue de la République"
                  {...register("pickupAddress")}
                />
                {errors.pickupAddress && (
                  <p className="text-xs text-red-600">
                    {errors.pickupAddress.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pickupAddress2">Complément (bâtiment, étage...)</Label>
                <Input
                  id="pickupAddress2"
                  placeholder="Bâtiment B, 3e étage"
                  {...register("pickupAddress2")}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="pickupPostalCode">Code postal *</Label>
                <Input
                  id="pickupPostalCode"
                  placeholder="75011"
                  {...register("pickupPostalCode")}
                />
                {errors.pickupPostalCode && (
                  <p className="text-xs text-red-600">
                    {errors.pickupPostalCode.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pickupCity">Ville *</Label>
                <Input
                  id="pickupCity"
                  placeholder="Paris"
                  {...register("pickupCity")}
                />
                {errors.pickupCity && (
                  <p className="text-xs text-red-600">{errors.pickupCity.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pickupContactName">Nom du contact *</Label>
                <Input
                  id="pickupContactName"
                  {...register("pickupContactName")}
                />
                {errors.pickupContactName && (
                  <p className="text-xs text-red-600">
                    {errors.pickupContactName.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pickupContactPhone">Téléphone contact *</Label>
                <Input
                  id="pickupContactPhone"
                  {...register("pickupContactPhone")}
                />
                {errors.pickupContactPhone && (
                  <p className="text-xs text-red-600">
                    {errors.pickupContactPhone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="pickupPreferredDate">Date souhaitée de collecte</Label>
                <Input
                  id="pickupPreferredDate"
                  type="date"
                  {...register("pickupPreferredDate")}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Créneau horaire souhaité</Label>
                <Controller
                  name="pickupPreferredSlot"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value || PICKUP_TIME_SLOTS[0]}
                      onValueChange={(v) => field.onChange(v)}
                    >
                      <SelectTrigger className="w-full h-9 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PICKUP_TIME_SLOTS.map((slot) => (
                          <SelectItem key={slot} value={slot}>
                            {slot}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pickupAccessInstructions">Instructions d&apos;accès</Label>
                <Input
                  id="pickupAccessInstructions"
                  placeholder="Digicode, cour, quai..."
                  {...register("pickupAccessInstructions")}
                />
              </div>
            </div>

            {pickupSchedules.length > 0 && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#0F2B5B] flex items-center gap-1.5">
                    <Calendar className="size-4 text-sky-600" />
                    Programmes de collecte à venir (optionnel — cliquez pour pré-remplir)
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {pickupSchedules.slice(0, 6).map((sched) => {
                    const active = selectedScheduleId === sched.id;
                    return (
                      <button
                        key={sched.id}
                        type="button"
                        onClick={() => applySchedule(sched)}
                        className={cn(
                          "rounded-xl border p-3 text-left transition-all text-xs space-y-1",
                          active
                            ? "border-sky-600 bg-white ring-2 ring-sky-200 shadow-xs"
                            : "border-slate-200 bg-white/90 hover:border-sky-300"
                        )}
                      >
                        <div className="font-bold text-[#0F2B5B] flex items-center justify-between gap-1">
                          <span>{sched.city}</span>
                          <span className="text-[10px] font-mono text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded">
                            {formatDateRange(sched.collectionDate, sched.collectionEndDate)}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 line-clamp-1">
                          {sched.meetingPoint}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {sched.startTime} - {sched.endTime}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 flex items-center gap-2">
              <MapPin className="size-4 text-sky-600 shrink-0" />
              <span>
                Saisissez manuellement votre adresse complète ci-dessus pour planifier le passage de notre chauffeur.
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <Building2 className="size-5 text-[#0F2B5B] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0F2B5B]">
                  {warehouseInfo.name}
                </h3>
                <p className="text-sm text-slate-700">{warehouseInfo.address}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-white border p-3.5 space-y-1">
                <div className="font-semibold text-[#0F2B5B] flex items-center gap-1.5">
                  <Clock className="size-3.5 text-sky-600" />
                  Horaires de réception
                </div>
                <p className="text-slate-600">{warehouseInfo.openingHours}</p>
              </div>
              <div className="rounded-xl bg-white border p-3.5 space-y-1">
                <div className="font-semibold text-[#0F2B5B] flex items-center gap-1.5">
                  <Info className="size-3.5 text-sky-600" />
                  Instructions de dépôt
                </div>
                <p className="text-slate-600">{warehouseInfo.instructions}</p>
              </div>
            </div>

            <p className="text-xs text-sky-900 font-medium">
              Votre numéro de référence unique (COL-...) et votre reçu PDF seront générés immédiatement après validation de ce formulaire.
            </p>
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.back()}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={submitting}
          size="lg"
          className="h-12 px-8 bg-[#F97316] hover:bg-[#EA580C] text-white font-bold shadow-md"
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin mr-2" />
          ) : (
            <PackageCheck className="size-4 mr-2" />
          )}
          Enregistrer ma déclaration de colis
        </Button>
      </div>
    </form>
  );
}
