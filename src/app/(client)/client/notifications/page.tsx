"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function ClientNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      if (res.ok && data.notifications) {
        setNotifications(data.notifications);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success("Toutes les notifications marquées comme lues.");
    } catch {
      toast.error("Erreur réseau");
    }
  };

  const markRead = async (id: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2B5B]">Notifications</h1>
          <p className="text-sm text-slate-600">
            Alertes et actualisations en temps réel de vos envois.
          </p>
        </div>
        {notifications.some((n) => !n.isRead) && (
          <Button
            variant="outline"
            size="sm"
            onClick={markAllRead}
            className="text-xs"
          >
            <CheckCheck className="size-3.5 mr-1 text-sky-600" /> Tout marquer comme lu
          </Button>
        )}
      </div>

      <div className="surface-card rounded-2xl p-6">
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="size-6 animate-spin text-sky-600" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Bell className="size-8 text-slate-300 mx-auto" />
            <p className="text-sm text-slate-500">Aucune notification enregistrée.</p>
          </div>
        ) : (
          <div className="divide-y space-y-1">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "p-4 rounded-xl transition-colors flex items-start justify-between gap-3",
                  n.isRead ? "bg-white" : "bg-sky-50/60"
                )}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#0F2B5B]">{n.title}</span>
                    {!n.isRead && (
                      <span className="size-2 rounded-full bg-[#F97316] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                </div>

                <div className="shrink-0 flex items-center gap-2 pt-1">
                  {n.link && (
                    <Link
                      href={n.link}
                      onClick={() => markRead(n.id)}
                      className="rounded-lg bg-white border px-2.5 py-1 text-xs font-semibold text-sky-600 hover:bg-sky-50"
                    >
                      Consulter →
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markRead(n.id)}
                      className="text-[11px] text-slate-400 hover:text-slate-600"
                    >
                      Marquer lu
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
