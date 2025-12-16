# Revibe - Instagram Clone API

Production-grade Instagram clone built with NestJS, TypeScript, MongoDB, and JWT Authentication.

## 🚀 Features Implemented

### Module 1: Authentication (Instagram-Level)
- ✅ Signup with email or phone
- ✅ OTP verification (6-digit code with expiry)
- ✅ Login with password
- ✅ JWT access & refresh tokens
- ✅ Refresh token rotation
- ✅ Device & IP tracking
- ✅ Logout single device
- ✅ Logout all devices
- ✅ Account lock on brute-force attempts (5 failed attempts = 15 min lock)
- ✅ Soft delete support
- ✅ Secure password hashing (bcrypt with 12 rounds)
- ✅ Full Swagger documentation

## 🛠️ Tech Stack

- **NestJS** (latest) - Progressive Node.js framework
- **TypeScript** (strict mode) - Type safety
- **MongoDB** with **Mongoose** - Database
- **JWT** - Authentication
- **Passport** - Authentication middleware
- **class-validator** - DTO validation
- **Swagger/OpenAPI** - API documentation
- **bcrypt** - Password hashing

## 📦 Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (v5+)

### Steps

1. **Install dependencies:**
```bash
npm install @nestjs/mongoose mongoose @nestjs/jwt @nestjs/passport passport passport-jwt @nestjs/config @nestjs/swagger bcrypt class-validator class-transformer
```

2. **Install dev dependencies:**
```bash
npm install -D @types/bcrypt @types/passport-jwt
```

3. **Configure environment variables:**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/revibe
JWT_ACCESS_SECRET=your-super-secret-access-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
PORT=3000
```

4. **Start MongoDB:**
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or use local MongoDB installation
mongod
```

5. **Run the application:**
```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## 📚 API Documentation

Once the server is running, access Swagger documentation at:
```
http://localhost:3000/api/docs
```

## 🔐 Authentication Endpoints

### 1. Signup
**POST** `/auth/signup`

Register a new user with email or phone.

**Request Body:**
```json
{
  "email": "user@example.com",
  "phone": "+1234567890",
  "password": "Password@123",
  "deviceId": "device-uuid-123"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully. Please verify your account.",
  "userId": "507f1f77bcf86cd799439011"
}
```

### 2. Verify OTP
**POST** `/auth/verify-otp`

Verify the OTP sent during signup.

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

**Response:**
```json
{
  "message": "Account verified successfully"
}
```

### 3. Login
**POST** `/auth/login`

Login with email/phone and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password@123",
  "deviceId": "device-uuid-123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "507f1f77bcf86cd799439011"
}
```

### 4. Refresh Token
**POST** `/auth/refresh`

Get new access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "deviceId": "device-uuid-123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 5. Logout (Single Device)
**POST** `/auth/logout`

Logout from a specific device.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "deviceId": "device-uuid-123"
}
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

### 6. Logout All Devices
**POST** `/auth/logout-all`

Logout from all devices.

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:**
```json
{
  "message": "Logged out from all devices successfully"
}
```

## 🏗️ Architecture

```
src/
├── auth/
│   ├── dto/                        # Data Transfer Objects
│   │   ├── signup.dto.ts
│   │   ├── login.dto.ts
│   │   ├── verify-otp.dto.ts
│   │   ├── refresh-token.dto.ts
│   │   ├── logout.dto.ts
│   │   └── auth-response.dto.ts
│   ├── schemas/                    # Mongoose Schemas
│   │   ├── user.schema.ts
│   │   └── device.schema.ts
│   ├── strategies/                 # Passport Strategies
│   │   └── jwt.strategy.ts
│   ├── guards/                     # Auth Guards
│   │   └── jwt-auth.guard.ts
│   ├── auth.controller.ts          # Routes & HTTP logic
│   ├── auth.service.ts             # Business logic
│   ├── auth.repository.ts          # Database operations
│   └── auth.module.ts              # Module configuration
├── app.module.ts
└── main.ts
```

## 🔒 Security Features

1. **Password Security:**
   - Bcrypt with 12 salt rounds
   - Minimum 8 characters
   - Must contain uppercase, lowercase, number, and special character

2. **Brute Force Protection:**
   - Maximum 5 failed login attempts
   - Account locked for 15 minutes after 5 failed attempts
   - Failed attempts counter resets on successful login

3. **Token Security:**
   - Access token expires in 15 minutes
   - Refresh token expires in 7 days
   - Token rotation on refresh
   - Device-based token management

4. **OTP Security:**
   - 6-digit random code
   - Expires in 10 minutes
   - One-time use only

5. **Soft Delete:**
   - Users are never permanently deleted
   - `isDeleted` flag for user accounts

## 📊 Database Schema

### User Collection
```typescript
{
  _id: ObjectId,
  email: string (unique, indexed),
  phone: string (unique, indexed),
  password: string (hashed),
  isDeleted: boolean,
  failedLoginAttempts: number,
  lockUntil: Date,
  otp: string,
  otpExpiresAt: Date,
  devices: ObjectId[],
  createdAt: Date,
  updatedAt: Date
}
```

### Device Collection
```typescript
{
  _id: ObjectId,
  userId: string (indexed),
  deviceId: string (indexed),
  ip: string,
  refreshToken: string,
  isLoggedOut: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/revibe` |
| `JWT_ACCESS_SECRET` | Secret for access tokens | `access-secret` |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | `refresh-secret` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment (development/production) | `development` |

## 🚧 Roadmap

- [ ] Email/SMS OTP delivery integration
- [ ] Rate limiting
- [ ] Redis for session management
- [ ] Two-factor authentication
- [ ] Social login (Google, Facebook, Apple)
- [ ] Account recovery
- [ ] User profile management
- [ ] Posts & Media uploads
- [ ] Stories
- [ ] Messaging
- [ ] Notifications
- [ ] Search & Explore
- [ ] Analytics

## 📄 License

UNLICENSED - Private project

## 👨‍💻 Author

Built with production-grade standards following Instagram's architecture patterns.

$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
