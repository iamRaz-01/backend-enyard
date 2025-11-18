# Enyard AI Nexus Backend

Express.js backend with TypeScript for FC Fleet application, featuring CCAvenue payment gateway integration and Firebase authentication.

## Features

- 🔐 **Firebase Authentication** - Secure user authentication and request validation
- 💳 **CCAvenue Payment Integration** - Complete payment processing with encryption/decryption
- 📱 **SMS Notifications** - Twilio-powered SMS notifications for booking updates
- 📧 **Email Notifications** - SendGrid-powered email notifications for booking updates
- 🛡️ **Security** - Helmet, CORS, rate limiting, and input validation
- 📝 **TypeScript** - Full type safety and better development experience
- 🚀 **Performance** - Compression, caching, and optimized middleware
- 📊 **Logging** - Comprehensive request logging and error tracking

## Prerequisites

- Node.js 18+
- npm or pnpm
- Firebase project with Admin SDK credentials
- CCAvenue merchant account

## Installation

1. **Clone and install dependencies:**
   ```bash
   cd enyard-ai-nexus-backend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   ```

   Fill in your configuration values in `.env`:
   ```env
   # Server Configuration
   PORT=3001
   NODE_ENV=development

   # CCAvenue Configuration
   CCAVENUE_MERCHANT_ID=your_merchant_id
   CCAVENUE_ACCESS_CODE=your_access_code
   CCAVENUE_WORKING_KEY=your_working_key
   CCAVENUE_REDIRECT_URL=https://your-domain.com/payment/response
   CCAVENUE_CANCEL_URL=https://your-domain.com/payment/cancel
   CCAVENUE_PAYMENT_URL=https://test.ccavenue.com/transaction/transaction.do?command=initiateTransaction

   # Firebase Configuration
   FIREBASE_PROJECT_ID=your_firebase_project_id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour Private Key Here\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

   # SendGrid Configuration
   SENDGRID_API_KEY=your_sendgrid_api_key_here
   FROM_EMAIL=noreply@firstclassfleet.com
   FROM_NAME=First Class Fleet

   # Twilio SMS Configuration
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ENABLE_SMS=true

   # Security
   JWT_SECRET=your_jwt_secret_key_here
   ```

3. **Firebase Setup:**
   - Go to Firebase Console → Project Settings → Service Accounts
   - Generate new private key
   - Download the JSON file and extract the values to your `.env`

4. **CCAvenue Setup:**
   - Get your merchant credentials from CCAvenue dashboard
   - Use test credentials for development
   - Update URLs to match your domain

5. **Twilio SMS Setup:**
   - Create a Twilio account at [twilio.com](https://www.twilio.com)
   - Get your Account SID and Auth Token from the Twilio Console
   - Purchase or verify a phone number for sending SMS
   - Update the environment variables with your Twilio credentials

## Development

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Lint code
npm run lint
npm run lint:fix
```

## API Endpoints

### Authentication
All protected endpoints require Firebase ID token in Authorization header:
```
Authorization: Bearer <firebase_id_token>
```

### Payment Endpoints

#### 1. Initialize Payment
```http
POST /api/payment/initialize
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "ORDER_123",
  "amount": 100.50,
  "currency": "AED",
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "+971501234567",
  "billingAddress": "123 Main St",
  "billingCity": "Dubai",
  "billingState": "Dubai",
  "billingCountry": "AE",
  "billingZip": "12345",
  "returnUrl": "https://your-domain.com/success",
  "cancelUrl": "https://your-domain.com/cancel"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment initialized successfully",
  "data": {
    "encRequest": "encrypted_request_string",
    "access_code": "your_access_code",
    "paymentUrl": "https://test.ccavenue.com/transaction/transaction.do?command=initiateTransaction"
  }
}
```

#### 2. Handle Payment Response
```http
POST /api/payment/response
Content-Type: application/json

{
  "encResp": "encrypted_response_from_ccavenue",
  "orderId": "ORDER_123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment successful",
  "data": {
    "orderId": "ORDER_123",
    "trackingId": "TRACK_456",
    "status": "Success",
    "amount": "100.50",
    "paymentMode": "Credit Card",
    "bankRefNo": "BANK_REF_789",
    "transactionDate": "2024-01-15 10:30:00",
    "isSuccessful": true
  }
}
```

#### 3. Verify Payment Status
```http
GET /api/payment/verify/:orderId/:trackingId
Authorization: Bearer <token>
```

#### 4. Get Payment History
```http
GET /api/payment/history
Authorization: Bearer <token>
```

### Health Check
```http
GET /api/health
```

### SMS Health Check
```http
GET /api/sms/health
```

**Response:**
```json
{
  "success": true,
  "message": "SMS service health check completed",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "sms": {
    "enabled": true,
    "healthy": true
  }
}
```

### Test SMS Service
```http
POST /api/booking/test-sms
Authorization: Bearer <token>
Content-Type: application/json

{
  "phoneNumber": "+971501234567",
  "message": "Test SMS from First Class Fleet"
}
```

**Response:**
```json
{
  "success": true,
  "message": "SMS test completed",
  "smsSent": true
}
```

## Project Structure

```
src/
├── config/          # Configuration and environment variables
├── controllers/     # Request handlers
├── middleware/      # Custom middleware (auth, validation)
├── routes/          # API route definitions
├── services/        # Business logic (Firebase, CCAvenue)
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── index.ts         # Main application entry point
```

## Security Features

- **Firebase Authentication** - Validates all requests using Firebase ID tokens
- **Rate Limiting** - Prevents abuse with configurable request limits
- **CORS Protection** - Restricts cross-origin requests
- **Helmet** - Security headers for protection against common vulnerabilities
- **Input Validation** - Validates all incoming request data
- **Error Handling** - Comprehensive error handling without exposing sensitive information

## CCAvenue Integration

The backend handles:
- ✅ Payment request encryption
- ✅ Response decryption
- ✅ Payment status verification
- ✅ Error handling and logging
- ✅ Secure credential management

## SMS Integration

The backend handles SMS notifications using Twilio:
- ✅ Booking confirmation SMS
- ✅ Driver assignment notifications (to both customer and driver)
- ✅ Booking cancellation notifications
- ✅ Ride status updates
- ✅ Ride reminders
- ✅ Error handling and logging
- ✅ Configurable SMS service (can be enabled/disabled)

## Firebase Integration

Features:
- ✅ ID token verification
- ✅ User authentication
- ✅ Custom token generation (for testing)
- ✅ User management

## Deployment

### Environment Variables
Ensure all required environment variables are set in production.

### Build Process
```bash
npm run build
npm start
```

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["npm", "start"]
```

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Error Handling

The application includes comprehensive error handling:
- Input validation errors (400)
- Authentication errors (401)
- Authorization errors (403)
- Not found errors (404)
- Rate limiting errors (429)
- Server errors (500)

All errors return consistent JSON responses with appropriate HTTP status codes.

## Logging

- Development: Detailed request logging with Morgan
- Production: Structured logging for monitoring
- Error logging with stack traces in development

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

ISC License
