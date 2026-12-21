import Link from "next/link";
import { Anchor, Container as ContainerIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  href = "/",
  companyName = "EAY Trans",
  light = false,
  compact = false,
}: {
  href?: string;
  companyName?: string;
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group shrink-0 whitespace-nowrap">
      <div
        className={cn(
          "relative flex size-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 shadow-sm shrink-0",
          light
            ? "bg-white/15 border border-white/20 text-white"
            : "bg-gradient-to-br from-[#0F2B5B] to-[#0B4A7D] text-white"
        )}
      >
        <ContainerIcon className="size-5" />
        <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[#F97316] text-white shadow">
          <Anchor className="size-2.5" />
        </span>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none whitespace-nowrap">
          <span
            className={cn(
              "text-sm sm:text-base font-bold tracking-tight whitespace-nowrap",
              light ? "text-white" : "text-[#0F2B5B]"
            )}
          >
            {companyName}
          </span>
          <span
            className={cn(
              "text-[10px] font-medium tracking-widest uppercase mt-0.5 whitespace-nowrap",
              light ? "text-sky-300" : "text-sky-600"
            )}
          >
            France → Madagascar
          </span>
        </div>
      )}
    </Link>
  );
}
