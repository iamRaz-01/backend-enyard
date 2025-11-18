import { notification } from "@/db/schema";

export type Notification = typeof notification.$inferSelect;
export type NewNotification = typeof notification.$inferInsert;

export interface CreateNotificationRequest {
  name: string;
  description: string;
}

export interface NotificationResponse {
  success: boolean;
  message: string;
  data?: Notification | Notification[];
}
