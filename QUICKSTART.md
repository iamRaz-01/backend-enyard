# Firebase Authentication - Quick Start

## 30-Second Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Add Environment Variables to `.env`

```env
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourPrivateKeyHere\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
```

### 3. Run Migration

```bash
# Using Drizzle
npm run db:migrate

# Or manually execute the SQL in:
# src/db/migrations/0001_add_firebase_support.sql
```

### 4. Start Server

```bash
npm run dev
```

## Test It

```bash
# Get a Firebase ID token from your frontend or Firebase Console
# Then test the endpoint:

curl -H "Authorization: Bearer <your_firebase_id_token>" \
  http://localhost:3001/api/auth/me
```

## API Endpoints

| Method | Path                          | Auth        | Purpose                  |
| ------ | ----------------------------- | ----------- | ------------------------ |
| GET    | `/api/auth/me`                | ✅ Required | Get user profile         |
| GET    | `/api/users/me`               | ✅ Required | Get user profile (alias) |
| POST   | `/api/auth/register-firebase` | ✅ Required | Update profile           |
| POST   | `/api/auth/logout`            | ✅ Required | Logout                   |

## Frontend Example (React)

```typescript
import { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";

export function Profile() {
	const [user, setUser] = useState(null);

	useEffect(() => {
		const auth = getAuth();
		auth.currentUser?.getIdToken().then(async (token) => {
			const res = await fetch("/api/auth/me", {
				headers: { Authorization: `Bearer ${token}` },
			});
			const data = await res.json();
			setUser(data.data);
		});
	}, []);

	return user ? (
		<div>
			<h1>Welcome, {user.firstname}!</h1>
			<p>Email: {user.email}</p>
			<p>Role: {user.role}</p>
		</div>
	) : (
		<p>Loading...</p>
	);
}
```

## Troubleshooting

| Error                                 | Solution                                             |
| ------------------------------------- | ---------------------------------------------------- |
| `Cannot find module 'firebase-admin'` | Run `npm install`                                    |
| `Firebase credentials not found`      | Check `.env` file has `FIREBASE_*` vars              |
| `Token verification failed`           | Token must be from your Firebase project             |
| `User not found in database`          | Migration not run - execute SQL in migrations folder |

## More Info

See `FIREBASE_INTEGRATION.md` for complete documentation.

## Architecture

```
Frontend (React/Next)
    ↓ Firebase ID Token
Backend (Express)
    ↓ Verify + Sync
PostgreSQL Database
```

## Key Points

- ✅ Firebase handles authentication
- ✅ PostgreSQL stores user profiles
- ✅ Backend verifies tokens on every request
- ✅ Users auto-sync to database
- ✅ Zero breaking changes to existing code

**That's it! You're ready to go.** 🚀
