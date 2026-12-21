"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#0F2B5B", "#0EA5E9", "#F97316", "#10B981", "#6366F1", "#EC4899"];

export function AdminDashboardCharts({
  statusBreakdown,
  volumeByCategory,
  monthlyTrend,
}: {
  statusBreakdown: { status: string; label: string; count: number }[];
  volumeByCategory: { category: string; volumeM3: number }[];
  monthlyTrend: { month: string; parcels: number; volumeM3: number; revenueEur: number }[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Evolution mensuelle Volume & Colis */}
      <div className="lg:col-span-8 surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0F2B5B]">
              Évolution des expéditions &amp; volume groupé
            </h3>
            <p className="text-xs text-slate-500">
              Volume total mensuel (m³) et nombre de colis déclarés
            </p>
          </div>
        </div>

        <div className="h-[280px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="parcelGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F2B5B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0F2B5B" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-md text-xs space-y-1">
                        <div className="font-bold text-[#0F2B5B]">{label}</div>
                        <div className="text-sky-600 font-semibold">
                          Volume : {Number(payload[0]?.value).toFixed(2)} m³
                        </div>
                        <div className="text-slate-700">
                          Colis : {payload[1]?.value}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="volumeM3"
                stroke="#0EA5E9"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#volGradient)"
                name="Volume (m³)"
              />
              <Area
                type="monotone"
                dataKey="parcels"
                stroke="#0F2B5B"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#parcelGradient)"
                name="Nombre colis"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Répartition par statut logistique */}
      <div className="lg:col-span-4 surface-card rounded-2xl p-6 space-y-4 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-[#0F2B5B]">
            Répartition des statuts
          </h3>
          <p className="text-xs text-slate-500">
            Pipeline actif de prise en charge
          </p>
        </div>

        <div className="h-[210px] w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusBreakdown}
                dataKey="count"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={78}
                paddingAngle={3}
              >
                {statusBreakdown.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0];
                    return (
                      <div className="rounded-lg border bg-white px-2.5 py-1.5 text-xs shadow-md">
                        <span className="font-semibold">{d?.name} : </span>
                        <span>{d?.value} colis</span>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 justify-center">
          {statusBreakdown.slice(0, 5).map((s, idx) => (
            <span key={s.status} className="inline-flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
              />
              {s.label} ({s.count})
            </span>
          ))}
        </div>
      </div>

      {/* Volume par catégorie */}
      <div className="lg:col-span-12 surface-card rounded-2xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0F2B5B]">
          Volume consolidé par catégorie de marchandises (m³)
        </h3>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={volumeByCategory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="category" tick={{ fontSize: 10, fill: "#64748B" }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} tickLine={false} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border bg-white px-3 py-1.5 text-xs shadow-md">
                        <div className="font-bold text-[#0F2B5B]">{label}</div>
                        <div className="text-sky-600 font-semibold">
                          {Number(payload[0]?.value).toFixed(3)} m³
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="volumeM3" fill="#0F2B5B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
