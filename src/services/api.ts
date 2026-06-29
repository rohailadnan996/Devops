import { User, Task } from "../types";

export function getRelativeUrl(suffix: string): string {
  const path = window.location.pathname;
  let base = "/";
  if (path.endsWith("/")) {
    base = path;
  } else {
    const segments = path.split("/");
    const lastSegment = segments[segments.length - 1];
    if (lastSegment.includes(".")) {
      base = segments.slice(0, -1).join("/") + "/";
    } else {
      base = path + "/";
    }
  }
  const cleanSuffix = suffix.startsWith("/") ? suffix.slice(1) : suffix;
  return `${base}${cleanSuffix}`;
}

const API_BASE = "api.php";

export const api = {
  async getUsers(): Promise<User[]> {
    const res = await fetch(getRelativeUrl(`${API_BASE}?action=getUsers`));
    if (!res.ok) throw new Error("Failed to fetch users");
    return res.json();
  },

  async saveUsers(users: User[]): Promise<void> {
    const res = await fetch(getRelativeUrl(`${API_BASE}?action=saveUsers`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(users),
    });
    if (!res.ok) throw new Error("Failed to save users");
  },

  async getTasks(): Promise<Task[]> {
    const res = await fetch(getRelativeUrl(`${API_BASE}?action=getTasks`));
    if (!res.ok) throw new Error("Failed to fetch tasks");
    return res.json();
  },

  async saveTasks(tasks: Task[]): Promise<void> {
    const res = await fetch(getRelativeUrl(`${API_BASE}?action=saveTasks`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tasks),
    });
    if (!res.ok) throw new Error("Failed to save tasks");
  },

  async getNotifications(): Promise<any[]> {
    const res = await fetch(getRelativeUrl(`${API_BASE}?action=getNotifications`));
    if (!res.ok) throw new Error("Failed to fetch notifications");
    return res.json();
  },

  async saveNotifications(notifications: any[]): Promise<void> {
    const res = await fetch(getRelativeUrl(`${API_BASE}?action=saveNotifications`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(notifications),
    });
    if (!res.ok) throw new Error("Failed to save notifications");
  },

  async addNotification(notification: any): Promise<void> {
    const res = await fetch(getRelativeUrl(`${API_BASE}?action=addNotification`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(notification),
    });
    if (!res.ok) throw new Error("Failed to add notification");
  }
};
