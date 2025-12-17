# 🚀 Quick Start Guide - Revibe Instagram Clone

## Prerequisites Checklist
- ✅ Node.js v18+ installed
- ✅ MongoDB installed or Docker for MongoDB
- ✅ All dependencies installed

## Step-by-Step Setup

### 1️⃣ Start MongoDB

**Option A: Using Docker (Recommended)**
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option B: Local MongoDB**
```powershell
mongod
```

### 2️⃣ Verify Environment Variables

Check that `.env` file exists with:
```env
MONGODB_URI=mongodb://localhost:27017/revibe
JWT_ACCESS_SECRET=revibe-access-secret-key-change-in-production-2024
JWT_REFRESH_SECRET=revibe-refresh-secret-key-change-in-production-2024
PORT=3000
NODE_ENV=development
```

### 3️⃣ Start the Application

```powershell
npm run start:dev
```

You should see:
```
🚀 Application is running on: http://localhost:3000
📚 Swagger documentation: http://localhost:3000/api/docs
```

### 4️⃣ Test the API

Open your browser and navigate to:
```
http://localhost:3000/api/docs
```

## 🧪 Testing the Auth Flow

### Test Signup (Using Swagger or Postman)

**POST** `http://localhost:3000/auth/signup`

```json
{
  "email": "test@example.com",
  "password": "Password@123",
  "deviceId": "test-device-001"
}
```

**Expected Response:**
```json
{
  "message": "OTP sent successfully. Please verify your account.",
  "userId": "67f8b9a2c3d4e5f6a7b8c9d0"
}
```

**Note:** The OTP will be printed in the console logs (for development). Check the terminal where the app is running.

### Verify OTP

**POST** `http://localhost:3000/auth/verify-otp`

```json
{
  "email": "test@example.com",
  "otp": "123456"
}
```

*(Replace `123456` with the OTP from console)*

### Login

**POST** `http://localhost:3000/auth/login`

```json
{
  "email": "test@example.com",
  "password": "Password@123",
  "deviceId": "test-device-001"
}
```

**Expected Response:**
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "userId": "67f8b9a2c3d4e5f6a7b8c9d0"
}
```

### Test Protected Endpoints

Copy the `accessToken` from login response and use it in the Authorization header:

**POST** `http://localhost:3000/auth/logout`

Headers:
```
Authorization: Bearer eyJhbGc...
```

Body:
```json
{
  "deviceId": "test-device-001"
}
```

## 📝 Common Issues & Solutions

### Issue: "Cannot connect to MongoDB"
**Solution:** Make sure MongoDB is running:
```powershell
# Check if MongoDB container is running
docker ps

# Start MongoDB container
docker start mongodb
```

### Issue: "Port 3000 already in use"
**Solution:** Change the port in `.env` file:
```env
PORT=3001
```

### Issue: "Module not found"
**Solution:** Reinstall dependencies:
```powershell
rm -r node_modules
npm install
```

## 🎯 Next Steps

1. ✅ Test all authentication endpoints
2. ✅ Review the code architecture
3. ✅ Integrate email/SMS service for OTP delivery
4. ✅ Add rate limiting
5. ✅ Implement the next module (User Profile, Posts, etc.)

## 📞 Need Help?

- Check the full README.md for detailed documentation
- Review the code comments in each file
- Use the Swagger UI for API exploration

## 🎉 Congratulations!

You now have a production-grade Instagram-level authentication system running!

**Module 1 (Auth) is complete with:**
- ✅ Signup with email/phone
- ✅ OTP verification
- ✅ Login with brute-force protection
- ✅ JWT tokens with rotation
- ✅ Device tracking
- ✅ Multi-device logout support
- ✅ Soft delete
- ✅ Full Swagger documentation
