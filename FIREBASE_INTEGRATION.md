# Firebase Authentication Integration Guide

## Overview

This document provides a complete guide to using the Firebase Authentication integration in the Enyard Backend. Firebase handles authentication and token verification, while PostgreSQL manages user profiles and authorization.

## Architecture

```
┌─────────────────────┐
│    Frontend App     │
│  (React/Next.js)    │
└──────────┬──────────┘
           │
    Firebase ID Token
           │
           ▼
┌─────────────────────────────┐
│   Express Backend           │
│  ┌───────────────────────┐  │
│  │ Firebase Middleware   │  │
│  │ - Verify Token        │  │
│  │ - Sync to PostgreSQL  │  │
│  │ - Inject req.user     │  │
│  └───────────────────────┘  │
└──────────┬──────────────────┘
           │
           ▼
┌─────────────────────────────┐
│   PostgreSQL Database       │
│  - User Profiles            │
│  - Authorization Data       │
│  - Firebase UID Mapping     │
└─────────────────────────────┘
```

## Setup

### 1. Environment Configuration

Create a `.env` file with Firebase credentials:

```env
# Firebase Admin SDK Configuration
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Private_Key_Here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# Optional: Path to service account JSON file (alternative to env vars)
FIREBASE_SERVICE_ACCOUNT_PATH=/path/to/service-account.json
```

### 2. Get Firebase Credentials

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click **⚙️ Project Settings** → **Service Accounts**
4. Click **Generate New Private Key**
5. Copy the values:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `private_key` → `FIREBASE_PRIVATE_KEY` (replace actual newlines with `\n`)
   - `client_email` → `FIREBASE_CLIENT_EMAIL`

### 3. Database Migration

Run the migration to add Firebase support:

```bash
# Using Drizzle (if configured)
npm run db:migrate

# Or manually execute the SQL:
# src/db/migrations/0001_add_firebase_support.sql
```

This migration:

- ✅ Adds `uid` column (Firebase UID) - unique index
- ✅ Makes `phone` optional for Firebase users
- ✅ Makes `password` optional for Firebase users
- ✅ Creates index on `uid` for fast lookups

## API Endpoints

### 1. Get Current User Profile

```http
GET /api/auth/me
Authorization: Bearer <firebase_id_token>
```

**Request:**

```bash
curl -H "Authorization: Bearer <your_firebase_id_token>" \
  http://localhost:3001/api/auth/me
```

**Response:**

```json
{
	"success": true,
	"message": "User profile retrieved",
	"data": {
		"id": "uuid-here",
		"firstname": "John",
		"lastname": "Doe",
		"email": "john@example.com",
		"phone": "+971501234567",
		"role": "user",
		"firebaseUid": "firebase-uid-here",
		"emailVerified": true
	}
}
```

### 2. Get User Profile

```http
GET /api/users/me
Authorization: Bearer <firebase_id_token>
```

Same response as `/api/auth/me` (alias endpoint)

### 3. Register/Update Profile (After Firebase Auth)

```http
POST /api/auth/register-firebase
Authorization: Bearer <firebase_id_token>
Content-Type: application/json

{
  "firstname": "John",
  "lastname": "Doe"
}
```

**Response:**

```json
{
	"success": true,
	"message": "User profile updated",
	"data": {
		"id": "uuid-here",
		"firstname": "John",
		"lastname": "Doe",
		"email": "john@example.com",
		"phone": "+971501234567",
		"role": "user"
	}
}
```

### 4. Logout

```http
POST /api/auth/logout
Authorization: Bearer <firebase_id_token>
```

**Response:**

```json
{
	"success": true,
	"message": "Logged out successfully",
	"data": null
}
```

## Frontend Integration

### 1. Get Firebase ID Token (React/Next.js)

```typescript
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
	apiKey: "YOUR_API_KEY",
	projectId: "YOUR_PROJECT_ID",
	// ... other config
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// After user signs in
const user = await signInWithEmailAndPassword(auth, email, password);
const idToken = await user.user.getIdToken();

// Send to backend
const response = await fetch("/api/auth/me", {
	headers: {
		Authorization: `Bearer ${idToken}`,
	},
});
```

### 2. Create HTTP Client with Token

```typescript
import axios from "axios";
import { getAuth } from "firebase/auth";

const api = axios.create({
	baseURL: process.env.REACT_APP_API_URL,
});

// Add Firebase token to every request
api.interceptors.request.use(async (config) => {
	const auth = getAuth();
	const user = auth.currentUser;

	if (user) {
		const token = await user.getIdToken();
		config.headers.Authorization = `Bearer ${token}`;
	}

	return config;
});

export default api;
```

### 3. Use in Components

```typescript
import { useEffect, useState } from "react";
import api from "./api";

export function UserProfile() {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		api
			.get("/api/auth/me")
			.then((res) => setUser(res.data.data))
			.catch((err) => console.error("Failed to fetch user:", err))
			.finally(() => setLoading(false));
	}, []);

	if (loading) return <div>Loading...</div>;
	if (!user) return <div>Not authenticated</div>;

	return (
		<div>
			<h1>
				{user.firstname} {user.lastname}
			</h1>
			<p>Email: {user.email}</p>
			<p>Role: {user.role}</p>
		</div>
	);
}
```

## Authentication Flow

### Sign Up → Register

```
┌─ Frontend ─┐
│   User     │
│ Credentials│
└─────┬──────┘
      │
      ▼
┌──────────────────────────────┐
│ Firebase Auth (Web SDK)      │
│ signUp() / signInWithEmail() │
└──────────┬───────────────────┘
           │
      ID Token
           │
           ▼
┌──────────────────────────────┐
│ Backend POST /auth/me        │
│ OR /auth/register-firebase   │
└──────────┬───────────────────┘
           │
    Verify Token + Sync
           │
           ▼
┌──────────────────────────────┐
│ PostgreSQL                   │
│ Create user record with UID  │
└──────────────────────────────┘
```

### Sign In Flow

```
┌─ Frontend ─┐
│  Email +   │
│ Password   │
└─────┬──────┘
      │
      ▼
┌──────────────────────────┐
│ Firebase Auth (Web SDK)  │
│ signInWithEmailAndPassword()
└──────────┬───────────────┘
           │
      ID Token
           │
           ▼
┌──────────────────────────┐
│ Backend GET /auth/me     │
└──────────┬───────────────┘
           │
    Verify + Fetch
           │
           ▼
┌──────────────────────────┐
│ PostgreSQL               │
│ Return user profile      │
└──────────────────────────┘
```

## Middleware Usage

### Protected Route (Requires Authentication)

```typescript
import { authenticateFirebaseToken } from "@/middleware/firebaseAuth";

router.get("/api/users/me", authenticateFirebaseToken, (req, res) => {
	// req.user = PostgreSQL user object
	// req.firebaseUser = Firebase decoded token
	res.json(req.user);
});
```

### Optional Authentication

```typescript
import { optionalFirebaseAuth } from "@/middleware/firebaseAuth";

router.get("/api/posts", optionalFirebaseAuth, (req, res) => {
	// req.user is populated if authenticated
	// request continues even if not authenticated
	res.json({ posts: [], user: req.user || null });
});
```

### Admin Only

```typescript
import {
	authenticateFirebaseToken,
	requireAdmin,
} from "@/middleware/firebaseAuth";

router.delete(
	"/api/users/:id",
	authenticateFirebaseToken,
	requireAdmin,
	(req, res) => {
		// Only admins can reach this
		res.json({ message: "User deleted" });
	}
);
```

## User Sync Details

When a request arrives with a Firebase token:

1. **Token Verification**: Firebase Admin SDK validates the token signature and expiry
2. **UID Extraction**: Extract Firebase UID from decoded token
3. **Database Lookup**: Check if user exists in PostgreSQL using UID
4. **Auto-Create**: If not found, automatically create user with:

   - `uid`: Firebase UID (unique)
   - `email`: From Firebase token
   - `firstname`, `lastname`: Parsed from Firebase displayName
   - `phone`: From Firebase phone_number claim
   - `role`: Default to "user"
   - `isVerified`: From Firebase email_verified claim

5. **Update Login**: Update `lastLoginAt` timestamp
6. **Inject Request**: Attach both objects:
   - `req.firebaseUser`: Raw Firebase token claims
   - `req.user`: PostgreSQL user record

## Key Points

### Email & Phone Nullability

- **Email**: Always required (from Firebase)
- **Phone**: Optional (Firebase users may not provide)
- **Password**: Null for Firebase users (they use Firebase Auth)

### Role Management

- Roles are stored in PostgreSQL, not Firebase
- Default role: `"user"`
- Update roles via database only
- Firebaseuses role for authorization decisions

### Token Verification

- Tokens verified with `checkRevoked: true`
- Tokens must not be expired
- Invalid/tampered tokens are rejected (401)
- Revoked tokens return 401

### UID Uniqueness

- Firebase UID is immutable and globally unique
- Used as primary foreign key for user mapping
- Internal UUID (id) remains for backward compatibility

## Error Handling

### 401 Unauthorized

```json
{
  "success": false,
  "message": "Unauthorized",
  "error": "No Bearer token provided" | "Firebase token verification failed"
}
```

**Causes:**

- Missing Authorization header
- Malformed token
- Expired token
- Token signature invalid
- Token revoked

### 403 Forbidden

```json
{
	"success": false,
	"message": "Forbidden",
	"error": "Admin role required"
}
```

**Causes:**

- User role insufficient for endpoint

### 500 Internal Server Error

```json
{
	"success": false,
	"message": "Unauthorized",
	"error": "Firebase verification failed: ..."
}
```

**Causes:**

- Firebase service unavailable
- Database sync failed
- Invalid credentials configuration

## Testing

### 1. Get Test Token (Firebase Console)

1. Go to Firebase Console
2. Authentication → Users
3. Click user → Custom claims
4. Copy the user's UID

### 2. Generate Custom Token (Backend Only)

```typescript
import { getFirebaseAuth } from "@/config/firebase";

const auth = getFirebaseAuth();
const customToken = await auth.createCustomToken(uid);
// Use this token for testing
```

### 3. Test Endpoint

```bash
curl -H "Authorization: Bearer <test_token>" \
  http://localhost:3001/api/auth/me
```

## Production Considerations

1. **Service Account Security**

   - Never commit service account JSON
   - Use environment variables
   - Rotate keys periodically

2. **Token Caching**

   - Frontend should cache ID token in sessionStorage
   - Refresh before expiry (1 hour)
   - Clear on logout

3. **Rate Limiting**

   - Implement on /auth/\* endpoints
   - Prevent token enumeration attacks

4. **Monitoring**

   - Log failed token verifications
   - Alert on revoked token attempts
   - Track authentication errors

5. **CORS Configuration**
   - Only allow trusted domains
   - Use credentials: include for cookies

## Troubleshooting

### "Cannot find module 'firebase-admin'"

Install dependencies:

```bash
npm install
```

### "Firebase credentials not found"

Check environment variables or service account file:

```bash
echo $FIREBASE_PROJECT_ID
ls firebase-service-account.json
```

### "Token verification failed"

- Verify token is from the correct Firebase project
- Check token is not expired
- Ensure credentials are valid
- Check `checkRevoked: true` for revoked tokens

### "User not synced to database"

- Check PostgreSQL connection
- Verify UID is unique
- Check email is not duplicate
- Review migration was executed

## Next Steps

1. ✅ Frontend integration with Firebase Web SDK
2. ✅ Add user profile completion endpoints
3. ✅ Implement password reset via Firebase
4. ✅ Add phone number verification
5. ✅ Set up admin user management
6. ✅ Implement custom claims for advanced authorization
7. ✅ Add token refresh logic for long sessions
