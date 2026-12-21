"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { registerSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      companyName: "",
      address: "",
      postalCode: "",
      city: "",
      password: "",
      confirmPassword: "",
      gdprConsent: false,
    },
  });

  const onSubmit = async (values: RegisterValues) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'inscription.");
        setSubmitting(false);
        return;
      }

      const signInRes = await signIn("credentials", {
        email: values.email.trim().toLowerCase(),
        password: values.password,
        redirect: false,
      });

      toast.success("Compte créé avec succès !");
      if (signInRes?.ok) {
        router.push("/client/dashboard");
      } else {
        router.push("/connexion");
      }
      router.refresh();
    } catch {
      toast.error("Erreur réseau lors de la création du compte.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="firstName">Prénom *</Label>
          <Input id="firstName" placeholder="Jean" {...register("firstName")} />
          {errors.firstName && (
            <p className="text-xs text-red-600">{errors.firstName.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lastName">Nom *</Label>
          <Input id="lastName" placeholder="Rasolofo" {...register("lastName")} />
          {errors.lastName && (
            <p className="text-xs text-red-600">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Adresse email *</Label>
          <Input
            id="email"
            type="email"
            placeholder="jean@exemple.fr"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Téléphone / WhatsApp *</Label>
          <Input
            id="phone"
            placeholder="+33 6 12 34 56 78"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="companyName">Société / Organisation (optionnel)</Label>
        <Input
          id="companyName"
          placeholder="Ex: Tana Import SARL"
          {...register("companyName")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">Adresse postale en France (optionnel)</Label>
        <Input
          id="address"
          placeholder="18 Rue de la République"
          {...register("address")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="postalCode">Code postal</Label>
          <Input id="postalCode" placeholder="75011" {...register("postalCode")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="city">Ville</Label>
          <Input id="city" placeholder="Paris" {...register("city")} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="password">Mot de passe * (min. 8 car.)</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirmation *</Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5">
        <Controller
          name="gdprConsent"
          control={control}
          render={({ field }) => (
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                className="mt-0.5"
              />
              <span>
                J&apos;accepte la{" "}
                <Link
                  href="/confidentialite"
                  className="font-semibold text-[#0F2B5B] underline"
                >
                  politique de confidentialité (RGPD)
                </Link>{" "}
                et les{" "}
                <Link
                  href="/conditions-generales"
                  className="font-semibold text-[#0F2B5B] underline"
                >
                  conditions générales
                </Link>{" "}
                pour le traitement de mes expéditions. *
              </span>
            </label>
          )}
        />
        {errors.gdprConsent && (
          <p className="text-xs text-red-600">{errors.gdprConsent.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={submitting}
        size="lg"
        className="w-full h-11 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold shadow-sm"
      >
        {submitting ? (
          <Loader2 className="size-4 animate-spin mr-2" />
        ) : (
          <UserPlus className="size-4 mr-2" />
        )}
        Créer mon compte client
      </Button>

      <p className="text-center text-sm text-slate-600">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-semibold text-[#0F2B5B] hover:underline">
          Se connecter
        </Link>
      </p>
    </form>
  );
}
