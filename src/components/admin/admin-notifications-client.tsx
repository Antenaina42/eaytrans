"use client";

import { useState } from "react";
import {
  Bell,
  Mail,
  MessageSquare,
  CheckCircle2,
  Clock,
  User,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

interface AdminNotificationsClientProps {
  notifications: any[];
  contactMessages: any[];
}

export function AdminNotificationsClient({
  notifications,
  contactMessages,
}: AdminNotificationsClientProps) {
  const [activeTab, setActiveTab] = useState<"system" | "contact">("system");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Centre de Notifications & Messages
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Suivi des alertes système d'exploitation et des demandes reçues via le formulaire de contact public.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setActiveTab("system")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "system"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Bell className="w-4 h-4" /> Alertes Système ({notifications.length})
        </button>

        <button
          onClick={() => setActiveTab("contact")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 ${
            activeTab === "contact"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Messages Publics ({contactMessages.length})
        </button>
      </div>

      {/* TAB 1: SYSTEM NOTIFICATIONS */}
      {activeTab === "system" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {notifications.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              Aucune notification système récente.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="p-4 hover:bg-slate-50/70 transition-colors flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      n.type === "SUCCESS"
                        ? "bg-emerald-50 text-emerald-600"
                        : n.type === "WARNING"
                        ? "bg-amber-50 text-amber-600"
                        : n.type === "ERROR"
                        ? "bg-rose-50 text-rose-600"
                        : "bg-blue-50 text-blue-600"
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">{n.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    <span className="text-[11px] text-slate-400 mt-1 block">
                      {formatDate(n.createdAt)}
                    </span>
                  </div>
                </div>

                {n.link && (
                  <Button
                    variant="ghost"
                    size="sm"
                    render={<Link href={n.link} />}
                    className="text-xs text-blue-600 hover:text-blue-700 h-8 gap-1 shrink-0"
                  >
                    Voir <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: CONTACT MESSAGES */}
      {activeTab === "contact" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {contactMessages.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              Aucun message reçu via le site public.
            </div>
          ) : (
            contactMessages.map((msg) => (
              <div key={msg.id} className="p-5 hover:bg-slate-50/70 transition-colors space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 text-sm">
                      {msg.name}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3" /> {msg.email}
                    </a>
                    {msg.phone && (
                      <span className="text-xs text-slate-500">({msg.phone})</span>
                    )}
                  </div>

                  <span className="text-xs text-slate-400">
                    {formatDate(msg.createdAt)}
                  </span>
                </div>

                {msg.subject && (
                  <p className="font-semibold text-slate-800 text-xs">{msg.subject}</p>
                )}

                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
