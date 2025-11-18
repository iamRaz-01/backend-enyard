import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { config } from "@/config";
import { notification } from "@/db/schema";
import { Notification, NewNotification } from "@/types";

import { SMSService } from "./smsService";
import { EmailService } from "./emailService";

export class NotificationService {
  static async getAllNotifications() {
    return await db.select().from(notification);
  }

  static async getNotificationById(id: string) {
    return await db.query.notification.findFirst({
      where: eq(notification.id, id),
    });
  }

  static async createNotification(data: NewNotification) {
    const [newNotification] = await db
      .insert(notification)
      .values(data)
      .returning();

    if (newNotification) {
      this.sendCreationNotifications(newNotification).catch((error) => {
        console.error("Failed to create notifications:", error);
      });
    }

    return newNotification;
  }

  static async deleteNotificationById(id: string) {
    const [deletedNotification] = await db
      .delete(notification)
      .where(eq(notification.id, id))
      .returning();
    return deletedNotification;
  }

  private static async sendCreationNotifications(notif: Notification) {
    const { name, email, phone } = notif;

    // 1. Send email to the user
    const userSubject = `We've received your notification`;
    const userHtml = `
      <p>Dear ${name},</p>
      <p>Thank you for contacting us. We have successfully received your message.</p>
      <p>Our team will get back to you shortly. We appreciate your patience.</p>
      <p>Best regards,<br/>The ENYARD Team</p>
    `;
    EmailService.sendEmail({
      to: email,
      subject: userSubject,
      html: userHtml,
    });

    // 2. Send email to the admin
    const adminSubject = `New Notification Received`;
    const adminHtml = `
      <p>A new notification has been received.</p>
      <ul>
        <li><strong>Name:</strong> ${name}</li>
        <li><strong>Email:</strong> ${email}</li>
        <li><strong>Phone:</strong> ${phone || "N/A"}</li>
      </ul>
      <p>Please check the admin panel for more details.</p>
    `;
    EmailService.sendEmail({
      to: config.admin.email,
      subject: adminSubject,
      html: adminHtml,
    });

    // 3. Send SMS to the user if phone number is provided
    if (phone) {
      const userSms = `Hi ${name}, we've received your message. We'll be in touch soon. - ENYARD`;
      SMSService.sendSMS({
        to: phone,
        message: userSms,
      });
    }

    // 4. Send SMS to the admin if configured
    if (config.admin.phone) {
      const adminSms = `New Notification from: ${name}. Email: ${email}`;
      SMSService.sendSMS({
        to: config.admin.phone,
        message: adminSms,
      });
    }
  }
}
