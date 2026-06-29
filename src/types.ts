export type Role = "Admin" | "User";
export type Status = "Pending" | "Completed";
export type Priority = "Low" | "Medium" | "High";

export interface User {
  id: string;
  username: string;
  password?: string;
  role: Role;
  officeLocation?: string;
  department?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'assignment' | 'completion' | 'deadline' | 'system' | 'acceptance';
  isRead: boolean;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // User ID
  status: Status;
  isAccepted: boolean;
  priority: Priority;
  category: string;
  timestampCreated: string;
  timestampCompleted?: string;
  deadline?: string;
  completionComment?: string;
}
