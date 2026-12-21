"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    q: "Comment envoyer un colis ?",
    a: "Créez votre compte client gratuitement, cliquez sur « Déclarer un colis », renseignez la description, les dimensions et le poids, puis choisissez entre l'enlèvement à domicile en France ou le dépôt direct à notre entrepôt.",
  },
  {
    q: "Puis-je faire récupérer mon colis ?",
    a: "Oui. Lors de votre déclaration, sélectionnez « Enlèvement à domicile », saisissez votre adresse en France et précisez le point exact sur la carte ainsi que votre créneau horaire souhaité. Un agent de collecte sera affecté à votre tournée.",
  },
  {
    q: "Comment calculer le volume ?",
    a: "Le volume en mètres cubes (m³) est calculé automatiquement selon la formule officielle : (Longueur en cm × Largeur en cm × Hauteur en cm) / 1 000 000. Nos agents confirment ensuite les mesures réelles à la réception en entrepôt.",
  },
  {
    q: "Comment suivre mon colis ?",
    a: "Chaque colis dispose d'une référence unique (ex: COL-...). Vous pouvez consulter sa timeline détaillée depuis votre espace client ou directement sur la page publique Suivi de colis.",
  },
  {
    q: "Puis-je déposer directement mes marchandises ?",
    a: "Oui, vous pouvez sélectionner le mode « Dépôt à l'entrepôt ». L'adresse du hub logistique, les horaires d'ouverture et les instructions d'accès vous sont immédiatement communiqués avec votre référence de dépôt.",
  },
  {
    q: "Comment fonctionne le groupage ?",
    a: "Une fois vos colis physiquement reçus, contrôlés et validés en entrepôt, nos responsables logistiques les affectent à un conteneur maritime en cours de remplissage vers Madagascar, dans le respect strict des limites de volume et de charge utile.",
  },
  {
    q: "Quand mon colis sera-t-il expédié ?",
    a: "Dès que le conteneur atteint son taux de remplissage cible et est clôturé, il passe au statut « Prêt à expédier » avec une date de départ prévue. Vous recevez automatiquement une notification à chaque changement d'étape.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="py-20 sm:py-24 bg-white border-t border-slate-200/80">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
            Questions Fréquentes
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2B5B]">
            Tout savoir sur nos expéditions
          </h2>
          <p className="text-slate-600 text-base">
            Retrouvez les réponses claires sur la déclaration, la collecte, le cubage et le groupage maritime.
          </p>
        </div>

        <Accordion className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => (
            <AccordionItem
              key={idx}
              value={`faq-${idx}`}
              className="rounded-2xl border border-slate-200 bg-slate-50/50 px-5 py-1"
            >
              <AccordionTrigger className="text-left text-base font-bold text-[#0F2B5B] hover:no-underline py-4">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-slate-600 leading-relaxed pb-4">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
