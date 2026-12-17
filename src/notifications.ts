import { useState, useEffect } from "react";
import { isMockMode, supabase } from "@/lib/supabase";
import { useAuth } from "@/auth";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  refCode?: string;
}

const NOTIFICATIONS_STORAGE_KEY = isMockMode ? "bst_notifications_data" : "bst_notifications_live_v1";

const initialNotifications: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Item match detected: Casio fx-991EX calculator",
    description: "A surrendered article at P3 Building matches your filed lost report.",
    timestamp: "12m ago",
    read: false,
    refCode: "LF-2041",
  },
  {
    id: "notif-2",
    title: "Claim verification underway: Apple MacBook Pro",
    description: "Student Services is reviewing submitted custody proof at P3 Building.",
    timestamp: "2h ago",
    read: false,
    refCode: "LF-2040",
  },
  {
    id: "notif-3",
    title: "Custody pass issued: Brown leather wallet",
    description: "Ownership confirmed. Present pass at P3 Building Student Services Desk.",
    timestamp: "Yesterday",
    read: false,
    refCode: "LF-2038",
  },
  {
    id: "notif-4",
    title: "Desk operating schedule notice",
    description: "P3 Building intake desk closes at 17:00 this Friday.",
    timestamp: "2 days ago",
    read: true,
  },
];

const defaultNotifications: NotificationItem[] = isMockMode ? initialNotifications : [];

const listeners = new Set<(items: NotificationItem[]) => void>();

function getStoredNotifications(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return defaultNotifications;
    return JSON.parse(raw);
  } catch {
    return defaultNotifications;
  }
}

function saveNotifications(items: NotificationItem[]) {
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota issues
  }
  listeners.forEach((listener) => listener(items));
}

export const notificationsStore = {
  getNotifications(): NotificationItem[] {
    return getStoredNotifications();
  },

  getUnreadCount(): number {
    return getStoredNotifications().filter((n) => !n.read).length;
  },

  markAsRead(id: string): void {
    const current = getStoredNotifications();
    const updated = current.map((item) => (item.id === id ? { ...item, read: true } : item));
    saveNotifications(updated);

    if (!isMockMode && supabase) {
      void supabase.from("notifications").update({ read: true }).eq("id", id);
    }
  },

  markAllAsRead(): void {
    const current = getStoredNotifications();
    const updated = current.map((item) => ({ ...item, read: true }));
    saveNotifications(updated);

    if (!isMockMode && supabase) {
      void supabase.auth.getUser().then(({ data }) => {
        if (data.user && supabase) {
          void supabase
            .from("notifications")
            .update({ read: true })
            .eq("user_id", data.user.id)
            .eq("read", false);
        }
      });
    }
  },

  addNotification(item: Omit<NotificationItem, "id" | "read" | "timestamp">): void {
    const current = getStoredNotifications();
    const newItem: NotificationItem = {
      ...item,
      id: "notif-" + Math.random().toString(36).substring(2, 9),
      read: false,
      timestamp: "Just now",
    };
    saveNotifications([newItem, ...current]);
  },

  subscribe(listener: (items: NotificationItem[]) => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

function formatRelativeNotifTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function mapDbNotification(row: {
  id: string;
  text: string;
  read: boolean;
  created_at: string;
}): NotificationItem {
  const refMatch = row.text.match(/\bLF-\d{4}\b/i);
  const firstSentenceEnd = row.text.indexOf(". ");
  const title =
    firstSentenceEnd > 0 ? row.text.slice(0, firstSentenceEnd) : row.text;
  const description =
    firstSentenceEnd > 0 ? row.text.slice(firstSentenceEnd + 2) : "Portal notification";
  return {
    id: row.id,
    title,
    description,
    timestamp: formatRelativeNotifTime(row.created_at),
    read: row.read,
    refCode: refMatch ? refMatch[0].toUpperCase() : undefined,
  };
}

export function useNotifications() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>(() => notificationsStore.getNotifications());

  useEffect(() => {
    return notificationsStore.subscribe((updated) => {
      setItems(updated);
    });
  }, []);

  useEffect(() => {
    if (isMockMode || !supabase) return;
    if (!user?.id) {
      saveNotifications([]);
      return;
    }

    let cancelled = false;

    const loadNotifications = async () => {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("notifications")
        .select("id, text, read, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(25);

      if (!cancelled && !error && data) {
        saveNotifications(data.map(mapDbNotification));
      }
    };

    void loadNotifications();

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          void loadNotifications();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase?.removeChannel(channel);
    };
  }, [user?.id]);

  const unreadCount = items.filter((n) => !n.read).length;

  return {
    notifications: items,
    unreadCount,
    markAsRead: (id: string) => notificationsStore.markAsRead(id),
    markAllAsRead: () => notificationsStore.markAllAsRead(),
    addNotification: (item: Omit<NotificationItem, "id" | "read" | "timestamp">) =>
      notificationsStore.addNotification(item),
  };
}
