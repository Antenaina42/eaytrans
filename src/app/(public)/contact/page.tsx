import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { getCompanySettingsSafe } from "@/lib/company-settings";
import { ContactForm } from "@/components/landing/contact-form";

export const metadata: Metadata = {
  title: "Contact",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  let settings = null;
  try {
    settings = await getCompanySettingsSafe();
  } catch {
    settings = null;
  }

  return (
    <div className="pt-28 pb-20 bg-[#F8FAFC] min-h-[85vh]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
            Contact &amp; Assistance
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F2B5B]">
            Échangez avec notre équipe logistique
          </h1>
          <p className="text-slate-600">
            Une question sur un enlèvement en France, le groupage ou les prochains départs de conteneurs vers Madagascar ?
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="surface-card rounded-2xl p-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="size-5 text-sky-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-[#0F2B5B]">Entrepôt &amp; Siège France</div>
                  <div className="text-sm text-slate-600">
                    {settings?.warehouseAddress ||
                      "18 Avenue des Docks Maritimes, 95500 Gonesse, France"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="size-5 text-sky-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-[#0F2B5B]">Horaires de réception</div>
                  <div className="text-sm text-slate-600">
                    {settings?.warehouseOpeningHours ||
                      "Lun - Ven : 08h30 - 18h00 | Sam : 09h00 - 13h00"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="size-5 text-sky-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-[#0F2B5B]">Téléphone</div>
                  <div className="text-sm text-slate-600">
                    {settings?.phone || "+33 1 84 60 24 10"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="size-5 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-[#0F2B5B]">WhatsApp</div>
                  <div className="text-sm text-slate-600">
                    {settings?.whatsapp || "+33 6 42 18 90 32"}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="size-5 text-sky-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-[#0F2B5B]">Email</div>
                  <div className="text-sm text-slate-600">
                    {settings?.email || "contact@eaytrans.com"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
