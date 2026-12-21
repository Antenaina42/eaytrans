"use client";

import { useState } from "react";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'envoi");
      } else {
        setSent(true);
        toast.success("Message envoyé à notre équipe !");
      }
    } catch {
      toast.error("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center space-y-4">
        <CheckCircle2 className="size-12 text-emerald-500 mx-auto" />
        <h3 className="text-xl font-bold text-[#0F2B5B]">
          Merci ! Votre message a bien été enregistré.
        </h3>
        <p className="text-sm text-slate-600">
          Notre équipe logistique a été notifiée et vous répondra dans les plus brefs délais.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            setSent(false);
            setForm({ fullName: "", email: "", phone: "", subject: "", message: "" });
          }}
        >
          Envoyer un autre message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">Nom complet *</Label>
          <Input
            id="fullName"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Jean Dupont"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="jean@exemple.fr"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Téléphone</Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+33 6 ..."
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="subject">Objet *</Label>
          <Input
            id="subject"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Demande d'information groupage"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">Message *</Label>
        <Textarea
          id="message"
          required
          rows={5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Précisez la nature de vos colis, ville d'enlèvement en France, destination à Madagascar..."
        />
      </div>

      <Button
        type="submit"
        disabled={loading}
        size="lg"
        className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold"
      >
        {loading ? (
          <Loader2 className="size-4 animate-spin mr-2" />
        ) : (
          <Send className="size-4 mr-2" />
        )}
        Envoyer ma demande
      </Button>
    </form>
  );
}
