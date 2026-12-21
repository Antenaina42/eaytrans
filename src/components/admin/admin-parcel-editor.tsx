"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Box,
  Building2,
  Camera,
  CheckCircle2,
  Container,
  Loader2,
  Save,
  Scale,
  ShieldCheck,
  Truck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { ParcelCategory, ParcelStatus, ReceptionMode } from "@/generated/prisma/enums";
import { PARCEL_CATEGORY_META, PARCEL_STATUS_META, RECEPTION_MODE_META } from "@/lib/constants";
import { calculateVolumeM3, formatCurrency, formatVolume, formatWeight } from "@/lib/utils";
import { DemoBadge, ParcelStatusBadge } from "@/components/shared/status-badge";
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

const editSchema = z.object({
  actualLengthCm: z.number().positive(),
  actualWidthCm: z.number().positive(),
  actualHeightCm: z.number().positive(),
  actualWeightKg: z.number().positive(),
  status: z.nativeEnum(ParcelStatus),
  comment: z.string().optional(),
});

type EditValues = z.infer<typeof editSchema>;

export interface AdminParcelDetailData {
  id: string;
  reference: string;
  name: string;
  description: string;
  category: ParcelCategory;
  quantity: number;
  declaredValue: number | null;
  declaredCurrency: string;
  comment: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
  volumeM3: number;
  actualLengthCm: number | null;
  actualWidthCm: number | null;
  actualHeightCm: number | null;
  actualWeightKg: number | null;
  actualVolumeM3: number | null;
  receptionMode: ReceptionMode;
  status: ParcelStatus;
  isDemo: boolean;
  client: {
    clientRef: string;
    name: string;
    email: string;
    phone: string | null;
  };
  container: { id: string; containerNumber: string; isLocked: boolean } | null;
  warehouseReception: {
    warehouseName: string;
    locationCode: string;
    condition: string | null;
    observations: string | null;
  } | null;
  photos: { id: string; url: string; caption: string | null }[];
}

export function AdminParcelEditor({ parcel }: { parcel: AdminParcelDetailData }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photos, setPhotos] = useState(parcel.photos);

  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      actualLengthCm: parcel.actualLengthCm ?? parcel.lengthCm,
      actualWidthCm: parcel.actualWidthCm ?? parcel.widthCm,
      actualHeightCm: parcel.actualHeightCm ?? parcel.heightCm,
      actualWeightKg: parcel.actualWeightKg ?? parcel.weightKg,
      status: parcel.status,
      comment: "",
    },
  });

  const curL = watch("actualLengthCm");
  const curW = watch("actualWidthCm");
  const curH = watch("actualHeightCm");
  const curWeight = watch("actualWeightKg");

  const calculatedActualVol = useMemo(
    () => calculateVolumeM3(curL, curW, curH),
    [curL, curW, curH]
  );

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        toast.error("Erreur lors de l'envoi");
      } else {
        // Link to parcel in backend
        await fetch(`/api/parcels/${parcel.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photoUrl: data.url }),
        });
        setPhotos((prev) => [
          ...prev,
          { id: Date.now().toString(), url: data.url, caption: "Photo administration" },
        ]);
        toast.success("Photo ajoutée à la fiche colis.");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: EditValues) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/parcels/${parcel.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur de mise à jour");
      } else {
        toast.success("Fiche colis mise à jour avec succès !");
        router.refresh();
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Parcel header card */}
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-[#0F2B5B] bg-slate-100 px-2.5 py-1 rounded-lg border">
                {parcel.reference}
              </span>
              <DemoBadge isDemo={parcel.isDemo} />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F2B5B]">{parcel.name}</h1>
            <p className="text-xs text-slate-500">
              Catégorie : {PARCEL_CATEGORY_META[parcel.category]} • Quantité : {parcel.quantity}
            </p>
          </div>
          <ParcelStatusBadge status={parcel.status} />
        </div>

        {/* Client & Logistics assignment */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border p-4 space-y-1 bg-slate-50">
            <span className="font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 text-[10px]">
              <User className="size-3.5 text-sky-600" /> Expéditeur / Client
            </span>
            <div className="font-bold text-slate-900 text-sm">{parcel.client.name}</div>
            <div className="text-slate-500">{parcel.client.email}</div>
            {parcel.client.phone && (
              <div className="text-slate-500">{parcel.client.phone}</div>
            )}
            <div className="font-mono text-sky-700 text-[11px] pt-1">
              Réf : {parcel.client.clientRef}
            </div>
          </div>

          <div className="rounded-xl border p-4 space-y-1 bg-slate-50">
            <span className="font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 text-[10px]">
              <Building2 className="size-3.5 text-teal-600" /> Réception Entrepôt
            </span>
            {parcel.warehouseReception ? (
              <>
                <div className="font-bold text-slate-900 text-sm">
                  {parcel.warehouseReception.warehouseName}
                </div>
                <div className="text-teal-700 font-semibold">
                  Emplacement : {parcel.warehouseReception.locationCode}
                </div>
                <div className="text-slate-500">
                  État : {parcel.warehouseReception.condition || "Conforme"}
                </div>
              </>
            ) : (
              <div className="text-slate-500 italic py-2">
                Pas encore réceptionné physiquement au hub
              </div>
            )}
          </div>

          <div className="rounded-xl border p-4 space-y-1 bg-slate-50">
            <span className="font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 text-[10px]">
              <Container className="size-3.5 text-indigo-600" /> Conteneur Maritime
            </span>
            {parcel.container ? (
              <>
                <div className="font-mono font-bold text-[#0F2B5B] text-sm">
                  {parcel.container.containerNumber}
                </div>
                <div className="text-slate-500">
                  {parcel.container.isLocked
                    ? "Conteneur clôturé et verrouillé"
                    : "Chargement en cours"}
                </div>
              </>
            ) : (
              <div className="text-slate-500 italic py-2">
                Non affecté à un conteneur
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editor Form: Dimensions & Weight Correction */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="surface-card rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center gap-2.5 border-b pb-3">
          <Scale className="size-5 text-sky-600" />
          <h2 className="text-lg font-bold text-[#0F2B5B]">
            Correction des dimensions réelles &amp; Changement de statut
          </h2>
        </div>

        {/* Declared vs Measured Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
            <div className="font-bold text-slate-700 uppercase tracking-wider">
              Déclaration initiale du client
            </div>
            <div className="text-slate-600">
              Dimensions : {parcel.lengthCm} × {parcel.widthCm} × {parcel.heightCm} cm
            </div>
            <div className="text-slate-600">
              Poids : {formatWeight(parcel.weightKg)} • Volume :{" "}
              {formatVolume(parcel.volumeM3)}
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 space-y-2 text-xs">
            <div className="font-bold text-sky-900 uppercase tracking-wider">
              Mesures réelles certifiées
            </div>
            <div className="text-sky-950 font-medium">
              Dimensions : {curL} × {curW} × {curH} cm
            </div>
            <div className="text-sky-950 font-bold text-sm">
              Poids : {formatWeight(curWeight)} • Volume :{" "}
              {formatVolume(calculatedActualVol)}
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="actualLengthCm">Longueur réelle (cm)</Label>
            <Input
              id="actualLengthCm"
              type="number"
              step="0.5"
              min={1}
              {...register("actualLengthCm", { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="actualWidthCm">Largeur réelle (cm)</Label>
            <Input
              id="actualWidthCm"
              type="number"
              step="0.5"
              min={1}
              {...register("actualWidthCm", { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="actualHeightCm">Hauteur réelle (cm)</Label>
            <Input
              id="actualHeightCm"
              type="number"
              step="0.5"
              min={1}
              {...register("actualHeightCm", { valueAsNumber: true })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="actualWeightKg">Poids certifié (kg)</Label>
            <Input
              id="actualWeightKg"
              type="number"
              step="0.1"
              min={0.1}
              {...register("actualWeightKg", { valueAsNumber: true })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Statut logistique actuel</Label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(val) => field.onChange(val as ParcelStatus)}
                >
                  <SelectTrigger className="w-full bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(PARCEL_STATUS_META) as ParcelStatus[]).map((st) => (
                      <SelectItem key={st} value={st}>
                        {PARCEL_STATUS_META[st].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="comment">Commentaire d&apos;opération (visible au client)</Label>
            <Input
              id="comment"
              placeholder="Ex: Contrôlé conforme, pesé au hub..."
              {...register("comment")}
            />
          </div>
        </div>

        {/* Photos & upload */}
        <div className="space-y-2 border-t pt-4">
          <div className="flex items-center justify-between">
            <Label>Photos justificatives du colis</Label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2B5B] hover:bg-sky-50">
              {uploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Camera className="size-3.5 text-sky-600" />
              )}
              Ajouter une photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUploadPhoto}
                className="hidden"
              />
            </label>
          </div>
          {photos.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {photos.map((p) => (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="size-20 rounded-lg border overflow-hidden bg-slate-100"
                >
                  <img src={p.url} alt="Photo" className="size-full object-cover" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#0F2B5B] hover:bg-[#0B2249] text-white"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin mr-2" />
            ) : (
              <Save className="size-4 mr-2" />
            )}
            Enregistrer les modifications
          </Button>
        </div>
      </form>
    </div>
  );
}
