"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Lock,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { loginSchema } from "@/lib/validations/auth";
import { isStaffRole } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      const res = await signIn("credentials", {
        email: values.email.trim().toLowerCase(),
        password: values.password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Email ou mot de passe incorrect.");
        setSubmitting(false);
        return;
      }

      const session = await getSession();
      toast.success("Connexion réussie !");
      if (callbackUrl && callbackUrl.startsWith("/")) {
        router.push(callbackUrl);
      } else if (isStaffRole(session?.user?.role)) {
        router.push("/admin/dashboard");
      } else {
        router.push("/client/dashboard");
      }
      router.refresh();
    } catch {
      toast.error("Erreur lors de l'authentification.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue("email", email);
    setValue("password", password);
    toast.info(`Identifiants de démonstration pré-remplis (${email})`);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Adresse email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <Input
              id="email"
              type="email"
              placeholder="vous@exemple.fr"
              className="pl-10 h-11"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Mot de passe</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="pl-10 h-11"
              {...register("password")}
            />
          </div>
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={submitting}
          size="lg"
          className="w-full h-11 bg-[#0F2B5B] hover:bg-[#0B2249] text-white font-semibold shadow-sm"
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin mr-2" />
          ) : (
            <ArrowRight className="size-4 mr-2" />
          )}
          Se connecter
        </Button>
      </form>

      {/* Comptes de démonstration */}
      <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F2B5B]">
          <Sparkles className="size-3.5 text-[#F97316]" />
          Comptes de démonstration
        </div>
        <p className="text-xs text-slate-600">
          Cliquez pour pré-remplir un profil de test :
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => fillDemo("client@exportation-plateforme.fr", "Client123!")}
            className="flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-left text-xs hover:bg-sky-100/60 transition-colors"
          >
            <User className="size-3.5 text-sky-600 shrink-0" />
            <div>
              <div className="font-semibold text-[#0F2B5B]">Client</div>
              <div className="text-[10px] text-slate-500">Espace expéditeur</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => fillDemo("reception@exportation-plateforme.fr", "Agent123!")}
            className="flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-left text-xs hover:bg-sky-100/60 transition-colors"
          >
            <ShieldCheck className="size-3.5 text-teal-600 shrink-0" />
            <div>
              <div className="font-semibold text-[#0F2B5B]">Agent entrepôt</div>
              <div className="text-[10px] text-slate-500">Réception &amp; pesée</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => fillDemo("admin@exportation-plateforme.fr", "Admin123!")}
            className="flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-left text-xs hover:bg-sky-100/60 transition-colors"
          >
            <ShieldCheck className="size-3.5 text-[#F97316] shrink-0" />
            <div>
              <div className="font-semibold text-[#0F2B5B]">Super Admin</div>
              <div className="text-[10px] text-slate-500">Back-office complet</div>
            </div>
          </button>
        </div>
      </div>

      <p className="text-center text-sm text-slate-600">
        Pas encore de compte expéditeur ?{" "}
        <Link
          href="/inscription"
          className="font-semibold text-[#F97316] hover:underline"
        >
          Créer un compte gratuitement
        </Link>
      </p>
    </div>
  );
}
