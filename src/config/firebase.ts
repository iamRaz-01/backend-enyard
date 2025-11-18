import * as admin from "firebase-admin";
import * as fs from "fs";
import * as path from "path";

// ========================================
// Firebase Admin SDK Initialization
// ========================================

let firebaseApp: admin.app.App | null = null;

/**
 * Initialize Firebase Admin SDK with service account credentials
 * Idempotent: Only initializes once, returns same instance on subsequent calls
 */
export function initializeFirebase(): admin.app.App {
	// Return existing instance if already initialized
	if (firebaseApp && admin.apps.length > 0) {
		return firebaseApp;
	}

	try {
		let credentials: admin.ServiceAccount;

		// Priority 1: Load from FIREBASE_SERVICE_ACCOUNT_PATH (recommended)
		const serviceAccountPath = process.env["FIREBASE_SERVICE_ACCOUNT_PATH"];
		if (serviceAccountPath && fs.existsSync(serviceAccountPath)) {
			console.log(
				`📄 Loading Firebase credentials from: ${serviceAccountPath}`
			);
			const credentialsFile = fs.readFileSync(serviceAccountPath, "utf-8");
			credentials = JSON.parse(credentialsFile);
		}
		// Priority 2: Use environment variables as fallback
		else if (process.env["FIREBASE_PROJECT_ID"]) {
			console.log("🔐 Loading Firebase credentials from environment variables");
			credentials = {
				projectId: process.env["FIREBASE_PROJECT_ID"],
				privateKey: (process.env["FIREBASE_PRIVATE_KEY"] || "").replace(
					/\\n/g,
					"\n"
				),
				clientEmail: process.env["FIREBASE_CLIENT_EMAIL"] || "",
			};
		}
		// Priority 3: Check default location
		else {
			const defaultPath = path.join(
				process.cwd(),
				"firebase-service-account.json"
			);
			if (fs.existsSync(defaultPath)) {
				console.log(
					`📄 Loading Firebase credentials from default location: ${defaultPath}`
				);
				const credentialsFile = fs.readFileSync(defaultPath, "utf-8");
				credentials = JSON.parse(credentialsFile);
			} else {
				throw new Error(
					`Firebase credentials not found. ` +
						`Option 1: Set FIREBASE_SERVICE_ACCOUNT_PATH in .env (RECOMMENDED) ` +
						`Option 2: Set FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL in .env ` +
						`Option 3: Place firebase-service-account.json in project root`
				);
			}
		}

		// Validate privateKey format when provided
		if (credentials && (credentials as any).privateKey) {
			const pk: string = (credentials as any).privateKey;
			if (!pk.includes("-----BEGIN PRIVATE KEY-----")) {
				console.warn(
					"⚠️ Firebase private key does not appear to be a valid PEM. " +
						"Make sure you supplied the full private key (with -----BEGIN PRIVATE KEY----- and -----END PRIVATE KEY----- lines).\n" +
						"If you stored the key in an environment variable, ensure you replaced newlines with `\\n` and that the application replaces them back (the backend replaces `\\n` by default)."
				);
			}

			// Extra safety: private key must be reasonably long
			if (pk.length < 100) {
				console.warn(
					"⚠️ Firebase private key looks unusually short. Verify that you provided the correct service account private key."
				);
			}
		}

		// Initialize Firebase Admin SDK
		firebaseApp = admin.initializeApp({
			credential: admin.credential.cert(credentials),
		});

		console.log("✓ Firebase Admin SDK initialized successfully");
		return firebaseApp;
	} catch (error) {
		console.error("✗ Failed to initialize Firebase Admin SDK:", error);
		throw new Error(
			`Firebase initialization failed: ${
				error instanceof Error ? error.message : String(error)
			}`
		);
	}
}

/**
 * Get the initialized Firebase app instance
 * Throws if Firebase has not been initialized
 */
export function getFirebaseApp(): admin.app.App {
	if (!firebaseApp || admin.apps.length === 0) {
		return initializeFirebase();
	}
	return firebaseApp;
}

/**
 * Get Firebase Auth instance
 */
export function getFirebaseAuth(): admin.auth.Auth {
	const app = getFirebaseApp();
	return admin.auth(app);
}

/**
 * Verify a Firebase ID token
 * Returns decoded token with user info
 * @throws Error if token is invalid or expired
 */
export async function verifyFirebaseToken(
	token: string
): Promise<admin.auth.DecodedIdToken> {
	try {
		console.log("Verifying Firebase token...");
		const auth = getFirebaseAuth();
		const decodedToken = await auth.verifyIdToken(token, true); // checkRevoked = true
		return decodedToken;
	} catch (error) {
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error";

		// Common misconfiguration: using a symmetric secret where an RSA public key is required
		if (
			errorMessage.includes("secretOrPrivateKey must be an asymmetric key") ||
			errorMessage.includes("invalid algorithm")
		) {
			throw new Error(
				`Firebase token verification failed: ${errorMessage}. ` +
					`This usually means your Firebase Admin credentials are misconfigured. ` +
					`Ensure you provided a service account private key (PEM) via FIREBASE_PRIVATE_KEY or set FIREBASE_SERVICE_ACCOUNT_PATH to a valid JSON file. Do NOT use your project API key or JWT secret here.`
			);
		}

		throw new Error(`Firebase token verification failed: ${errorMessage}`);
	}
}

/**
 * Get or create user in Firebase
 * Used for server-side user management
 */
export async function getOrCreateFirebaseUser(userRecord: {
	email: string;
	displayName?: string;
	photoURL?: string;
	phoneNumber?: string;
	disabled?: boolean;
}): Promise<admin.auth.UserRecord> {
	const auth = getFirebaseAuth();

	try {
		// Try to get existing user by email
		return await auth.getUserByEmail(userRecord.email);
	} catch (error: any) {
		// If user not found, create new user
		if (error.code === "auth/user-not-found") {
			return await auth.createUser({
				email: userRecord.email,
				displayName: userRecord.displayName ?? null,
				photoURL: userRecord.photoURL ?? null,
				phoneNumber: userRecord.phoneNumber ?? null,
				disabled: userRecord.disabled || false,
			});
		}
		throw error;
	}
}

/**
 * Delete a Firebase user
 * Used when deleting backend user accounts
 */
export async function deleteFirebaseUser(uid: string): Promise<void> {
	const auth = getFirebaseAuth();
	await auth.deleteUser(uid);
}

export default {
	initializeFirebase,
	getFirebaseApp,
	getFirebaseAuth,
	verifyFirebaseToken,
	getOrCreateFirebaseUser,
	deleteFirebaseUser,
};
