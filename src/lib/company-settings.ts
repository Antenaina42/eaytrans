import prisma from "@/lib/prisma";

const OLD_BRAND_NAMES = new Set([
  "exportation plateforme",
  "exportation platteforme",
]);

/**
 * Fetches CompanySettings and automatically upgrades any legacy brand string
 * ("Exportation Plateforme" / "Exportation Platteforme") stored in DB to "EAY Trans".
 */
export async function getCompanySettingsSafe() {
  const settings = await prisma.companySettings.findFirst();
  if (!settings) return null;

  const normalizedName = settings.companyName.trim().toLowerCase();
  const needsNameUpgrade = OLD_BRAND_NAMES.has(normalizedName);
  const needsNoticeUpgrade =
    typeof settings.legalNotice === "string" &&
    /exportation plat+eforme/i.test(settings.legalNotice);
  const needsEmailUpgrade =
    typeof settings.email === "string" &&
    settings.email.toLowerCase() === "contact@exportation-plateforme.fr";

  if (!needsNameUpgrade && !needsNoticeUpgrade && !needsEmailUpgrade) {
    return settings;
  }

  try {
    return await prisma.companySettings.update({
      where: { id: settings.id },
      data: {
        ...(needsNameUpgrade ? { companyName: "EAY Trans" } : {}),
        ...(needsNoticeUpgrade && settings.legalNotice
          ? {
              legalNotice: settings.legalNotice.replace(
                /exportation plat+eforme/gi,
                "EAY Trans"
              ),
            }
          : {}),
        ...(needsEmailUpgrade ? { email: "contact@eaytrans.com" } : {}),
      },
    });
  } catch (err) {
    console.error("[getCompanySettingsSafe] Auto-brand upgrade skipped:", err);
    return {
      ...settings,
      companyName: needsNameUpgrade ? "EAY Trans" : settings.companyName,
    };
  }
}
