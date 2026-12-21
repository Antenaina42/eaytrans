import { getCompanySettingsSafe } from "@/lib/company-settings";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let settings = null;
  try {
    settings = await getCompanySettingsSafe();
  } catch {
    settings = null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader companyName={settings?.companyName || "EAY Trans"} />
      <main className="flex-1">{children}</main>
      <PublicFooter settings={settings} />
    </div>
  );
}
