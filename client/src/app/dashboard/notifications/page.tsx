"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCheck, Check } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import type { Notification } from "@/types";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/notifications?limit=50")
      .then((res) => setNotifications(res.data.notifications ?? res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="mr-2 h-4 w-4" />
            Mark All Read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card className="border-0 p-12 text-center shadow-sm">
          <Bell className="mx-auto mb-3 h-10 w-10 text-gray-300" />
          <p className="text-gray-500">No notifications yet.</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <Card
              key={n._id}
              className={`flex items-start gap-3 border-0 p-4 shadow-sm transition-colors ${
                !n.isRead ? "bg-emerald-50/60" : "bg-white"
              }`}
            >
              <div className="mt-0.5">
                {!n.isRead ? (
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                ) : (
                  <div className="h-2.5 w-2.5 rounded-full bg-gray-200" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.isRead ? "font-medium text-gray-900" : "text-gray-600"}`}>
                  {n.title}
                </p>
                <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">{n.message}</p>
                <p className="mt-1 text-[11px] text-gray-400">
                  {formatDateTime(n.createdAt || "")}
                </p>
              </div>
              {!n.isRead && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0"
                  onClick={() => markRead(n._id)}
                >
                  <Check className="h-4 w-4" />
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
