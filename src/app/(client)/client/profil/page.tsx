"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound, Loader2, Save, UserCheck, Shield } from "lucide-react";
import { toast } from "sonner";
import { profileUpdateSchema, changePasswordSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateTime } from "@/lib/utils";

type ProfileValues = z.infer<typeof profileUpdateSchema>;
type PasswordValues = z.infer<typeof changePasswordSchema>;

export default function ClientProfilePage() {
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [logs, setLogs] = useState<{ id: string; action: string; createdAt: string }[]>([]);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
      companyName: "",
      address: "",
      address2: "",
      city: "",
      postalCode: "",
    },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          profileForm.reset({
            firstName: data.user.firstName || "",
            lastName: data.user.lastName || "",
            phone: data.user.phone || "",
            companyName: data.user.clientProfile?.companyName || "",
            address: data.user.clientProfile?.address || "",
            address2: data.user.clientProfile?.address2 || "",
            city: data.user.clientProfile?.city || "",
            postalCode: data.user.clientProfile?.postalCode || "",
          });
          if (data.logs) setLogs(data.logs);
        }
      })
      .finally(() => setLoading(false));
  }, [profileForm]);

  const onProfileSubmit = async (values: ProfileValues) => {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur de mise à jour");
      } else {
        toast.success("Profil mis à jour avec succès !");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setSavingProfile(false);
    }
  };

  const onPasswordSubmit = async (values: PasswordValues) => {
    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors du changement de mot de passe");
      } else {
        toast.success("Mot de passe modifié avec succès !");
        passwordForm.reset();
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="size-6 animate-spin text-sky-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F2B5B]">Mon profil client</h1>
        <p className="text-sm text-slate-600">
          Gérez vos coordonnées de facturation, adresse par défaut et sécurité.
        </p>
      </div>

      {/* Profil form */}
      <form
        onSubmit={profileForm.handleSubmit(onProfileSubmit)}
        className="surface-card rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center gap-2.5 border-b pb-3">
          <UserCheck className="size-5 text-sky-600" />
          <h2 className="text-lg font-bold text-[#0F2B5B]">
            Informations personnelles &amp; adresse par défaut
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="firstName">Prénom *</Label>
            <Input id="firstName" {...profileForm.register("firstName")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastName">Nom *</Label>
            <Input id="lastName" {...profileForm.register("lastName")} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="phone">Téléphone / WhatsApp</Label>
            <Input id="phone" {...profileForm.register("phone")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="companyName">Raison sociale / Société</Label>
            <Input id="companyName" {...profileForm.register("companyName")} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address">Adresse en France</Label>
          <Input id="address" {...profileForm.register("address")} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="address2">Complément d&apos;adresse</Label>
            <Input id="address2" {...profileForm.register("address2")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="postalCode">Code postal</Label>
            <Input id="postalCode" {...profileForm.register("postalCode")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">Ville</Label>
            <Input id="city" {...profileForm.register("city")} />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={savingProfile}
            className="bg-[#0F2B5B] hover:bg-[#0B2249] text-white"
          >
            {savingProfile ? (
              <Loader2 className="size-4 animate-spin mr-2" />
            ) : (
              <Save className="size-4 mr-2" />
            )}
            Enregistrer les modifications
          </Button>
        </div>
      </form>

      {/* Mot de passe */}
      <form
        onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
        className="surface-card rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b pb-3">
          <KeyRound className="size-5 text-[#F97316]" />
          <h2 className="text-lg font-bold text-[#0F2B5B]">
            Modifier mon mot de passe
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="currentPassword">Mot de passe actuel</Label>
            <Input
              id="currentPassword"
              type="password"
              {...passwordForm.register("currentPassword")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="newPassword">Nouveau mot de passe (min. 8)</Label>
            <Input
              id="newPassword"
              type="password"
              {...passwordForm.register("newPassword")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirmer nouveau mot de passe</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...passwordForm.register("confirmPassword")}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={savingPassword}
            variant="outline"
            className="border-slate-300"
          >
            {savingPassword && <Loader2 className="size-4 animate-spin mr-2" />}
            Mettre à jour le mot de passe
          </Button>
        </div>
      </form>

      {/* Journal d'opérations récentes */}
      {logs.length > 0 && (
        <div className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Shield className="size-4 text-emerald-600" /> Historique de sécurité récent
          </div>
          <div className="divide-y text-xs text-slate-600">
            {logs.map((log) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between">
                <span>Action : {log.action}</span>
                <span className="text-slate-400">{formatDateTime(log.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
