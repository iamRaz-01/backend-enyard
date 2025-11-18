import { config } from "@/config";
import twilio from "twilio";
import { generateOTP } from "@/utils/otp.util";

// Initialize Twilio client
const twilioClient = twilio(config.twilio.accountSid, config.twilio.authToken);

interface SMSData {
	to: string;
	message: string;
}

export class SMSService {
	private static fromNumber = config.twilio.phoneNumber;

	/**
	 * Send a generic SMS
	 */
	static async sendSMS(smsData: SMSData): Promise<boolean> {
		try {
			if (!config.twilio.enabled) {
				console.log("SMS notifications are disabled");
				return false;
			}

			if (!config.twilio.accountSid || !config.twilio.authToken) {
				console.error("Twilio credentials not configured");
				return false;
			}

			const message = await twilioClient.messages.create({
				body: smsData.message,
				from: this.fromNumber,
				to: smsData.to,
			});

			console.log(
				`SMS sent successfully to ${smsData.to}, SID: ${message.sid}`
			);
			return true;
		} catch (error) {
			console.error("Error sending SMS:", error);
			return false;
		}
	}

	/**
	 * Send a verification OTP to the provided phone number.
	 * Returns the generated OTP so the caller can persist it along with expiry.
	 * In development when SMS is disabled, returns the OTP for convenience.
	 */
	static async sendVerificationOtp(
		to: string,
		expiryMinutes = 10
	): Promise<{ success: boolean; otp?: string; sid?: string; error?: string }> {
		try {
			const otp = generateOTP();

			const message = `Your verification code is ${otp}. It expires in ${expiryMinutes} minutes.`;

			// If SMS is disabled in config, log and return OTP for local development
			if (!config.twilio.enabled) {
				console.log(`SMS disabled — returning OTP for ${to}: ${otp}`);
				return { success: true, otp };
			}

			if (!config.twilio.accountSid || !config.twilio.authToken) {
				const err = "Twilio credentials not configured";
				console.error(err);
				return { success: false, error: err };
			}

			const twilioMsg = await twilioClient.messages.create({
				body: message,
				from: this.fromNumber,
				to,
			});

			console.log(`OTP sent to ${to}, SID: ${twilioMsg.sid}`);
			return { success: true, otp, sid: twilioMsg.sid };
		} catch (error: any) {
			console.error("Failed to send verification OTP:", error);
			return { success: false, error: error?.message || String(error) };
		}
	}
	/**
	 * Test SMS service connection
	 */
	static async testConnection(): Promise<boolean> {
		try {
			if (!config.twilio.enabled) {
				console.log("SMS service is disabled");
				return false;
			}

			// Try to send a test message to verify credentials
			const testMessage = await twilioClient.messages.create({
				body: "Test message from First Class Fleet SMS service",
				from: this.fromNumber,
				to: this.fromNumber, // Send to our own number for testing
			});

			console.log("SMS service connection test successful:", testMessage.sid);
			return true;
		} catch (error) {
			console.error("SMS service connection test failed:", error);
			return false;
		}
	}
}

export default SMSService;
