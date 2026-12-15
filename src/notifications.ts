import { useState, useEffect } from "react";
import { isMockMode } from "@/lib/supabase";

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
  },

  markAllAsRead(): void {
    const current = getStoredNotifications();
    const updated = current.map((item) => ({ ...item, read: true }));
    saveNotifications(updated);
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

export function useNotifications() {
  const [items, setItems] = useState<NotificationItem[]>(() => notificationsStore.getNotifications());

  useEffect(() => {
    return notificationsStore.subscribe((updated) => {
      setItems(updated);
    });
  }, []);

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
