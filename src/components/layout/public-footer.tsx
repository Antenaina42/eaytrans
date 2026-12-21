import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, Ship } from "lucide-react";
import { BrandLogo } from "@/components/shared/logo";

export interface FooterSettings {
  companyName?: string | null;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  defaultDeparturePort?: string | null;
  defaultArrivalPort?: string | null;
}

export function PublicFooter({ settings }: { settings?: FooterSettings | null }) {
  const companyName = settings?.companyName || "EAY Trans";
  const address =
    [settings?.address, settings?.postalCode, settings?.city, settings?.country]
      .filter(Boolean)
      .join(", ") || "18 Avenue des Docks Maritimes, 95500 Gonesse, France";
  const email = settings?.email || "contact@exportation-plateforme.fr";
  const phone = settings?.phone || "+33 1 84 60 24 10";
  const whatsapp = settings?.whatsapp || "+33 6 42 18 90 32";
  const whatsappDigits = whatsapp.replace(/\D/g, "");

  return (
    <footer className="bg-[#091B3A] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo companyName={companyName} light />
            <p className="text-sm text-slate-300/90 leading-relaxed">
              Spécialiste du groupage maritime, de la collecte en France et de
              l&apos;exportation sécurisée vers Madagascar par conteneur.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-sky-200 border border-white/10">
              <Ship className="size-3.5 text-sky-400" />
              <span>
                {settings?.defaultDeparturePort || "Le Havre"} →{" "}
                {settings?.defaultArrivalPort || "Toamasina"}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/services" className="hover:text-sky-400 transition-colors">
                  Nos services logistiques
                </Link>
              </li>
              <li>
                <Link href="/fonctionnement" className="hover:text-sky-400 transition-colors">
                  Comment ça marche ?
                </Link>
              </li>
              <li>
                <Link href="/tarifs" className="hover:text-sky-400 transition-colors">
                  Nos tarifs &amp; estimateur
                </Link>
              </li>
              <li>
                <Link href="/suivi" className="hover:text-sky-400 transition-colors">
                  Suivi de colis en ligne
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-sky-400 transition-colors">
                  Questions fréquentes
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Espaces &amp; Conformité
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/connexion" className="hover:text-sky-400 transition-colors">
                  Connexion client / entreprise
                </Link>
              </li>
              <li>
                <Link href="/inscription" className="hover:text-sky-400 transition-colors">
                  Créer un compte expéditeur
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-sky-400 transition-colors">
                  Nous contacter
                </Link>
              </li>
              <li>
                <Link
                  href="/conditions-generales"
                  className="hover:text-sky-400 transition-colors"
                >
                  Conditions générales
                </Link>
              </li>
              <li>
                <Link
                  href="/confidentialite"
                  className="hover:text-sky-400 transition-colors"
                >
                  Politique de confidentialité (RGPD)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Coordonnées
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="size-4 text-sky-400 mt-0.5 shrink-0" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 text-sky-400 shrink-0" />
                <a href={`tel:${phone}`} className="hover:text-white transition-colors">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 text-sky-400 shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                  {email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="size-4 text-emerald-400 shrink-0" />
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 transition-colors"
                >
                  WhatsApp : {whatsapp}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
            <p>
              © {new Date().getFullYear()} {companyName}. Tous droits réservés.
            </p>
            <span className="hidden sm:inline text-slate-600">•</span>
            <p>
              Créé par{" "}
              <a
                href="https://m-itlevelup.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-300 hover:text-white underline underline-offset-2 transition-colors"
              >
                M-IT LevelUp
              </a>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/conditions-generales" className="hover:text-white">
              CGU / CGV
            </Link>
            <Link href="/confidentialite" className="hover:text-white">
              Confidentialité &amp; RGPD
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
