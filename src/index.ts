import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import express from "express";
import compression from "compression";

import apiRouter from "@/routes";
import { config } from "@/config";

// Initialize Express app
const app: express.Express = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
	cors({
		origin: config.cors.allowedOrigins,
		credentials: true,
		methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
	})
);

// Compression middleware
app.use(compression());

// Logging middleware
if (config.nodeEnv === "development") {
	app.use(morgan("dev"));
} else {
	app.use(morgan("combined"));
}

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health check endpoint
app.get("/api/health", (_, res) => {
	res.status(200).json({
		success: true,
		message: "Server is running",
		timestamp: new Date().toISOString(),
		environment: config.nodeEnv,
	});
});

// SMS health check endpoint
app.get("/api/sms/health", async (_, res) => {
	try {
		const { SMSService } = await import("@/services/smsService");
		const smsHealthy = await SMSService.testConnection();

		res.status(200).json({
			success: true,
			message: "SMS service health check completed",
			timestamp: new Date().toISOString(),
			sms: {
				enabled: config.twilio.enabled,
				healthy: smsHealthy,
			},
		});
	} catch (error) {
		res.status(500).json({
			success: false,
			message: "SMS service health check failed",
			timestamp: new Date().toISOString(),
			error: error instanceof Error ? error.message : "Unknown error",
		});
	}
});

// API routes
app.use("/api", apiRouter);

// 404 handler
app.use("*", (req, res) => {
	res.status(404).json({
		success: false,
		message: "Route not found",
		error: `Cannot ${req.method} ${req.originalUrl}`,
	});
});

// Global error handler
app.use(
	(
		error: Error & { statusCode?: number },
		_: express.Request,
		res: express.Response,
		__: express.NextFunction
	) => {
		console.error("Global error handler:", error);

		const statusCode = error.statusCode || 500;
		const message = error.message || "Internal server error";

		res.status(statusCode).json({
			success: false,
			message: "An error occurred",
			error:
				config.nodeEnv === "development" ? message : "Internal server error",
		});
	}
);

// Start server
const PORT = config.port;

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
	console.log(`Environment: ${config.nodeEnv}`);
	console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
	console.log("SIGTERM received. Shutting down gracefully...");
	process.exit(0);
});

process.on("SIGINT", () => {
	console.log("SIGINT received. Shutting down gracefully...");
	process.exit(0);
});

export default app;
