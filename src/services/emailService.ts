import { config } from "@/config";
import sgMail from "@sendgrid/mail";

// Initialize SendGrid with API key
if (config.sendgrid.apiKey) {
  sgMail.setApiKey(config.sendgrid.apiKey);
}

interface EmailData {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

interface BookingNotificationData {
  bookingId: string;
  customerName: string;
  customerEmail: string;
  driverName?: string;
  driverEmail?: string;
  pickupLocation: string;
  dropoffLocation: string;
  pickupDateTime: string;
  amount: string;
  vehicleType?: string;
  driverPhone?: string;
}

interface BookingInitiationData {
  orderId: string;
  trackingId?: string;
  customerName: string;
  customerEmail: string;
  pickupLocation: string;
  dropoffLocation: string | undefined;
  pickupDateTime: string | undefined;
  amount: string;
  vehicleType?: string;
  bookingType: string;
}

export class EmailService {
  private static fromEmail =
    config.sendgrid.fromEmail || "noreply@firstclassfleet.com";
  private static fromName = config.sendgrid.fromName || "First Class Fleet";

  /**
   * Send a generic email
   */
  static async sendEmail(emailData: EmailData): Promise<boolean> {
    try {
      if (!config.sendgrid.apiKey) {
        console.error("SendGrid API key not configured");
        return false;
      }

      const msg = {
        to: emailData.to,
        from: {
          email: emailData.from || this.fromEmail,
          name: this.fromName,
        },
        subject: emailData.subject,
        html: emailData.html,
      };

      await sgMail.send(msg);
      console.log(`Email sent successfully to ${emailData.to}`);
      return true;
    } catch (error) {
      console.error("Error sending email:", error);
      return false;
    }
  }

  /**
   * Send booking confirmation email to customer
   */
  static async sendBookingConfirmationEmail(
    data: BookingNotificationData,
  ): Promise<boolean> {
    const subject = `Booking Confirmed - ${data.bookingId}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Confirmed</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ea384c; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .driver-info { background: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .button { display: inline-block; background: #ea384c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Booking Confirmed!</h1>
            <p>Your ride has been confirmed and a driver has been assigned</p>
          </div>

          <div class="content">
            <h2>Hello ${data.customerName},</h2>
            <p>Great news! Your booking has been confirmed and a driver has been assigned to your ride.</p>

            <div class="booking-details">
              <h3>Booking Details</h3>
              <div class="detail-row">
                <span class="label">Booking ID:</span>
                <span class="value">${data.bookingId}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Location:</span>
                <span class="value">${data.pickupLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Dropoff Location:</span>
                <span class="value">${data.dropoffLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Date & Time:</span>
                <span class="value">${data.pickupDateTime}</span>
              </div>
              <div class="detail-row">
                <span class="label">Amount:</span>
                <span class="value">${data.amount}</span>
              </div>
              ${
                data.vehicleType
                  ? `
              <div class="detail-row">
                <span class="label">Vehicle Type:</span>
                <span class="value">${data.vehicleType}</span>
              </div>
              `
                  : ""
              }
            </div>

            ${
              data.driverName
                ? `
            <div class="driver-info">
              <h3>🚗 Your Driver</h3>
              <p><strong>Name:</strong> ${data.driverName}</p>
              ${
                data.driverPhone
                  ? `<p><strong>Phone:</strong> ${data.driverPhone}</p>`
                  : ""
              }
              <p>Your driver will contact you shortly and arrive at the pickup location on time.</p>
            </div>
            `
                : ""
            }

            <div style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">Track Your Ride</a>
            </div>

            <p><strong>Important Notes:</strong></p>
            <ul>
              <li>Please be ready at the pickup location 5 minutes before the scheduled time</li>
              <li>Your driver will contact you when they're on the way</li>
              <li>For any changes or cancellations, please contact our support team</li>
            </ul>

            <div class="footer">
              <p>Thank you for choosing First Class Fleet!</p>
              <p>If you have any questions, please contact us at support@firstclassfleet.com</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: data.customerEmail,
      subject,
      html,
    });
  }

  /**
   * Send booking initiation email to customer
   */
  static async sendBookingInitiationEmail(
    data: BookingInitiationData,
  ): Promise<boolean> {
    const subject = `Booking Initiated - ${data.orderId}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Initiated</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ea384c; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .order-info { background: #e8f4fd; padding: 15px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .button { display: inline-block; background: #ea384c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .status { display: inline-block; background: #ffd700; color: #333; padding: 8px 16px; border-radius: 20px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📋 Booking Initiated!</h1>
            <p>Your ${data.bookingType} booking has been successfully initiated</p>
          </div>

          <div class="content">
            <h2>Hello ${data.customerName},</h2>
            <p>Great news! Your booking has been initiated and is now being processed.</p>

            <div class="order-info">
              <h3>📋 Order Information</h3>
              <div class="detail-row">
                <span class="label">Order ID:</span>
                <span class="value"><strong>${data.orderId}</strong></span>
              </div>
              ${
                data.trackingId
                  ? `
              <div class="detail-row">
                <span class="label">Tracking ID:</span>
                <span class="value"><strong>${data.trackingId}</strong></span>
              </div>
              `
                  : ""
              }
              <div class="detail-row">
                <span class="label">Status:</span>
                <span class="value"><span class="status">Processing</span></span>
              </div>
            </div>

            <div class="booking-details">
              <h3>🚗 Booking Details</h3>
              <div class="detail-row">
                <span class="label">Service Type:</span>
                <span class="value">${data.bookingType}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Location:</span>
                <span class="value">${data.pickupLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Dropoff Location:</span>
                <span class="value">${data.dropoffLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Date & Time:</span>
                <span class="value">${data.pickupDateTime}</span>
              </div>
              <div class="detail-row">
                <span class="label">Amount:</span>
                <span class="value"><strong>${data.amount}</strong></span>
              </div>
              ${
                data.vehicleType
                  ? `
              <div class="detail-row">
                <span class="label">Vehicle Type:</span>
                <span class="value">${data.vehicleType}</span>
              </div>
              `
                  : ""
              }
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">Track Your Booking</a>
            </div>

            <p><strong>What happens next?</strong></p>
            <ul>
              <li>✅ Your booking is being processed</li>
              <li>🚗 Vehicle and driver assignment in progress</li>
              <li>📱 You'll receive confirmation once everything is ready</li>
              <li>⏰ Please be ready at the pickup location on time</li>
            </ul>

            <div class="footer">
              <p>Thank you for choosing First Class Fleet!</p>
              <p>If you have any questions, please contact us at support@firstclassfleet.com</p>
              <p><strong>Order ID:</strong> ${data.orderId}</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: data.customerEmail,
      subject,
      html,
    });
  }

  /**
   * Send booking initiation email to admin
   */
  static async sendAdminBookingNotificationEmail(
    data: BookingInitiationData,
  ): Promise<boolean> {
    const subject = `📥 New Booking Received - ${data.orderId}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Booking Notification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #333; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .status { display: inline-block; background: #ffd700; color: #333; padding: 6px 14px; border-radius: 20px; font-weight: bold; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📥 New Booking Alert</h1>
            <p>A new ${data.bookingType} booking has been received</p>
          </div>

          <div class="content">
            <h2>Booking Information</h2>
            <div class="detail-row">
              <span class="label">Customer:</span>
              <span class="value">${data.customerName} (${data.customerEmail})</span>
            </div>

            <div class="booking-details">
              <div class="detail-row">
                <span class="label">Order ID:</span>
                <span class="value"><strong>${data.orderId}</strong></span>
              </div>
              ${
                data.trackingId
                  ? `
              <div class="detail-row">
                <span class="label">Tracking ID:</span>
                <span class="value">${data.trackingId}</span>
              </div>
              `
                  : ""
              }
              <div class="detail-row">
                <span class="label">Service Type:</span>
                <span class="value">${data.bookingType}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup:</span>
                <span class="value">${data.pickupLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Dropoff:</span>
                <span class="value">${data.dropoffLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Date & Time:</span>
                <span class="value">${data.pickupDateTime}</span>
              </div>
              <div class="detail-row">
                <span class="label">Amount:</span>
                <span class="value"><strong>${data.amount}</strong></span>
              </div>
              ${
                data.vehicleType
                  ? `
              <div class="detail-row">
                <span class="label">Vehicle Type:</span>
                <span class="value">${data.vehicleType}</span>
              </div>
              `
                  : ""
              }
              <div class="detail-row">
                <span class="label">Status:</span>
                <span class="value"><span class="status">New Booking</span></span>
              </div>
            </div>

            <div class="footer">
              <p>This is an automated notification from First Class Fleet system.</p>
              <p><strong>Order ID:</strong> ${data.orderId}</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: "booking@fcfleets.com",
      subject,
      html,
    });
  }

  /**
   * Send driver assignment notification email to driver
   */
  static async sendDriverAssignmentEmail(
    data: BookingNotificationData,
  ): Promise<boolean> {
    const subject = `New Ride Assignment - ${data.bookingId}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Ride Assignment</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .customer-info { background: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .urgent { background: #dc2626; color: white; padding: 10px; border-radius: 6px; margin: 15px 0; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚗 New Ride Assignment</h1>
            <p>You have been assigned a new ride</p>
          </div>

          <div class="content">
            <h2>Hello ${data.driverName},</h2>
            <p>You have been assigned a new ride. Please review the details below and contact the customer as soon as possible.</p>

            <div class="urgent">
              <strong>⚠️ Action Required:</strong> Please contact the customer to confirm pickup details
            </div>

            <div class="booking-details">
              <h3>Ride Details</h3>
              <div class="detail-row">
                <span class="label">Booking ID:</span>
                <span class="value">${data.bookingId}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Location:</span>
                <span class="value">${data.pickupLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Dropoff Location:</span>
                <span class="value">${data.dropoffLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Date & Time:</span>
                <span class="value">${data.pickupDateTime}</span>
              </div>
              <div class="detail-row">
                <span class="label">Fare Amount:</span>
                <span class="value">${data.amount}</span>
              </div>
              ${
                data.vehicleType
                  ? `
              <div class="detail-row">
                <span class="label">Vehicle Type:</span>
                <span class="value">${data.vehicleType}</span>
              </div>
              `
                  : ""
              }
            </div>

            <div class="customer-info">
              <h3>👤 Customer Information</h3>
              <p><strong>Name:</strong> ${data.customerName}</p>
              <p><strong>Email:</strong> ${data.customerEmail}</p>
              <p>Please contact the customer to confirm pickup details and estimated arrival time.</p>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">View in Driver App</a>
            </div>

            <p><strong>Important Instructions:</strong></p>
            <ul>
              <li>Contact the customer immediately to confirm pickup details</li>
              <li>Arrive at the pickup location 5 minutes before the scheduled time</li>
              <li>Maintain professional behavior and ensure a clean vehicle</li>
              <li>Update the ride status in the driver app as you progress</li>
            </ul>

            <div class="footer">
              <p>Thank you for being part of the First Class Fleet team!</p>
              <p>For support, contact us at drivers@firstclassfleet.com</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: data.driverEmail!,
      subject,
      html,
    });
  }

  /**
   * Send cash payment confirmation email to customer
   */
  static async sendCashPaymentConfirmationEmail(
    data: BookingNotificationData,
  ): Promise<boolean> {
    const subject = `Cash Payment Selected - ${data.bookingId}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cash Payment Selected</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #059669; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .button { display: inline-block; background: #059669; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .payment-notice { background: #ecfdf5; border: 1px solid #a7f3d0; padding: 15px; border-radius: 6px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💵 Cash Payment Selected</h1>
            <p>Your booking is confirmed with cash payment</p>
          </div>

          <div class="content">
            <h2>Hello ${data.customerName},</h2>
            <p>Great news! You've selected cash payment for your booking. Your ride is now confirmed and being processed.</p>

            <div class="payment-notice">
              <h3>💰 Payment Information</h3>
              <p><strong>Payment Method:</strong> Cash</p>
              <p><strong>Payment Status:</strong> Pending (Pay at pickup)</p>
              <p><strong>Amount Due:</strong> ${data.amount}</p>
            </div>

            <div class="booking-details">
              <h3>Confirmed Booking Details</h3>
              <div class="detail-row">
                <span class="label">Booking ID:</span>
                <span class="value">${data.bookingId}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Location:</span>
                <span class="value">${data.pickupLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Dropoff Location:</span>
                <span class="value">${data.dropoffLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Scheduled Date & Time:</span>
                <span class="value">${data.pickupDateTime}</span>
              </div>
              <div class="detail-row">
                <span class="label">Vehicle Type:</span>
                <span class="value">${data.vehicleType || "N/A"}</span>
              </div>
              <div class="detail-row">
                <span class="label">Total Amount:</span>
                <span class="value">${data.amount}</span>
              </div>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">View Booking Details</a>
            </div>

            <p><strong>Important:</strong> Please have the exact amount ready in cash when your driver arrives. Your driver will collect the payment upon pickup.</p>

            <div class="footer">
              <p>Thank you for choosing First Class Fleet!</p>
              <p>For support, contact us at support@firstclassfleet.com</p>
            </div>
          </div>
        </div>
      </body>
    </html>
    `;

    return this.sendEmail({
      to: data.customerEmail,
      subject,
      html,
    });
  }

  /**
   * Send booking cancellation email to customer
   */
  static async sendBookingCancellationEmail(
    data: BookingNotificationData & { reason: string },
  ): Promise<boolean> {
    const subject = `Booking Cancelled - ${data.bookingId}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Cancelled</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .booking-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; color: #666; }
          .value { color: #333; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .button { display: inline-block; background: #ea384c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Booking Cancelled</h1>
            <p>Your booking has been cancelled</p>
          </div>

          <div class="content">
            <h2>Hello ${data.customerName},</h2>
            <p>We regret to inform you that your booking has been cancelled.</p>

            <div class="booking-details">
              <h3>Cancelled Booking Details</h3>
              <div class="detail-row">
                <span class="label">Booking ID:</span>
                <span class="value">${data.bookingId}</span>
              </div>
              <div class="detail-row">
                <span class="label">Pickup Location:</span>
                <span class="value">${data.pickupLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Dropoff Location:</span>
                <span class="value">${data.dropoffLocation}</span>
              </div>
              <div class="detail-row">
                <span class="label">Scheduled Date & Time:</span>
                <span class="value">${data.pickupDateTime}</span>
              </div>
              <div class="detail-row">
                <span class="label">Cancellation Reason:</span>
                <span class="value">${data.reason}</span>
              </div>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">Book New Ride</a>
            </div>

            <p>If you have any questions about this cancellation, please contact our support team.</p>

            <div class="footer">
              <p>Thank you for choosing First Class Fleet!</p>
              <p>For support, contact us at support@firstclassfleet.com</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({
      to: data.customerEmail,
      subject,
      html,
    });
  }
}

export default EmailService;
