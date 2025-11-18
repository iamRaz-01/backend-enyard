import dotenv from "dotenv";

// Load environment variables
dotenv.config();

export const config = {
	// Server configuration
	port: process.env["PORT"] || 3000,
	nodeEnv: process.env["NODE_ENV"] || "development",

	admin: {
		email: process.env["ADMIN_EMAIL"]!,
		phone: process.env["ADMIN_PHONE"]!,
	},

	databaseUrl:
		process.env["DATABASE_URL"] ||
		"postgresql://postgres:postgres@localhost:5432/fc_fleet_db",

	// Security configuration
	jwt: {
		secret: process.env["JWT_SECRET"]!,
		expiresIn: process.env["JWT_EXPIRES_IN"]!,
	},
	rateLimit: {
		windowMs: parseInt(process.env["RATE_LIMIT_WINDOW_MS"] || "900000"),
		maxRequests: parseInt(process.env["RATE_LIMIT_MAX_REQUESTS"] || "100"),
	},

	// SendGrid configuration
	sendgrid: {
		apiKey: process.env["SENDGRID_API_KEY"]!,
		fromEmail: process.env["FROM_EMAIL"]!,
		fromName: process.env["FROM_NAME"]!,
	},

	// Twilio SMS configuration
	twilio: {
		accountSid: process.env["TWILIO_ACCOUNT_SID"]!,
		authToken: process.env["TWILIO_AUTH_TOKEN"]!,
		phoneNumber: process.env["TWILIO_PHONE_NUMBER"]!,
		enabled: process.env["ENABLE_SMS"] === "true",
	},

	// CORS configuration
	cors: {
		allowedOrigins: process.env["ALLOWED_ORIGINS"]?.split(",") || [
			"http://localhost:3000",
			"http://localhost:5173",
		],
	},
};

// Validate required environment variables
const requiredEnvVars = [
	"JWT_SECRET",
	"SENDGRID_API_KEY",
	"TWILIO_ACCOUNT_SID",
	"TWILIO_AUTH_TOKEN",
	"TWILIO_PHONE_NUMBER",
];

for (const envVar of requiredEnvVars) {
	if (!process.env[envVar]) {
		throw new Error(`Missing required environment variable: ${envVar}`);
	}
}
