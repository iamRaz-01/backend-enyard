import { db } from "@/db/client";
import { businessApplication } from "@/db/schema";
import { BusinessApplication, NewBusinessApplication } from "@/types";
import { eq } from "drizzle-orm";
import { EmailService } from "./emailService";
import { SMSService } from "./smsService";
import { config } from "@/config";

export class BusinessApplicationService {
  static async getAllBusinessApplications() {
    return await db.select().from(businessApplication);
  }

  static async getBusinessApplicationById(id: string) {
    return await db.query.businessApplication.findFirst({
      where: eq(businessApplication.id, id),
    });
  }

  static async createBusinessApplication(data: NewBusinessApplication) {
    const [newApplication] = await db
      .insert(businessApplication)
      .values(data)
      .returning();

    if (newApplication) {
      this.sendCreationNotifications(newApplication).catch((error) => {
        console.error("Failed to send notifications:", error);
      });
    }

    return newApplication;
  }

  static async deleteBusinessApplicationById(id: string) {
    const [deletedApplication] = await db
      .delete(businessApplication)
      .where(eq(businessApplication.id, id))
      .returning();
    return deletedApplication;
  }

  private static async sendCreationNotifications(
    application: BusinessApplication,
  ) {
    const { fullName, email, phone, companyName } = application;

    // 1. Send email to the applicant
    const applicantSubject = `We've Received Your Application for ${companyName}`;
    const applicantHtml = `
      <p>Dear ${fullName},</p>
      <p>Thank you for your interest in ENYARD. We have successfully received your business application for <strong>${companyName}</strong>.</p>
      <p>Our team will review your application and get back to you shortly. We appreciate your patience.</p>
      <p>Best regards,<br/>The ENYARD Team</p>
    `;
    EmailService.sendEmail({
      to: email,
      subject: applicantSubject,
      html: applicantHtml,
    });

    // 2. Send email to the admin
    const adminSubject = `New Business Application: ${companyName}`;
    const adminHtml = `
      <p>A new business application has been submitted.</p>
      <ul>
        <li><strong>Company:</strong> ${companyName}</li>
        <li><strong>Contact Name:</strong> ${fullName}</li>
        <li><strong>Email:</strong> ${email}</li>
        <li><strong>Phone:</strong> ${phone || "N/A"}</li>
      </ul>
      <p>Please review the application in the admin panel.</p>
    `;
    EmailService.sendEmail({
      to: config.admin.email,
      subject: adminSubject,
      html: adminHtml,
    });

    // 3. Send SMS to the applicant if phone number is provided
    if (phone) {
      const applicantSms = `Hi ${fullName}, we've received your application for ${companyName}. We'll be in touch soon. - ENYARD`;
      SMSService.sendSMS({
        to: phone,
        message: applicantSms,
      });
    }

    // 4. Send SMS to the admin if configured
    if (config.admin.phone) {
      const adminSms = `New App: ${companyName} (${fullName}). Email: ${email}`;
      SMSService.sendSMS({
        to: config.admin.phone,
        message: adminSms,
      });
    }
  }
}
