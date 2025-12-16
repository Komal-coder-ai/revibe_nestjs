# 🧪 API Testing Collection - Revibe Auth Module

Complete test scenarios for Instagram-level authentication system.

## 📋 Test Scenarios

### Scenario 1: Complete User Journey (Happy Path)

#### 1.1 Signup with Email
```
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "Alice@123",
  "deviceId": "alice-phone-001"
}

Expected Status: 201 Created
Expected Response:
{
  "message": "OTP sent successfully. Please verify your account.",
  "userId": "507f1f77bcf86cd799439011"
}
```

**Action:** Check console for OTP code

#### 1.2 Verify OTP
```
POST http://localhost:3000/auth/verify-otp
Content-Type: application/json

{
  "email": "alice@example.com",
  "otp": "123456"
}

Expected Status: 200 OK
Expected Response:
{
  "message": "Account verified successfully"
}
```

#### 1.3 Login
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "Alice@123",
  "deviceId": "alice-phone-001"
}

Expected Status: 200 OK
Expected Response:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "507f1f77bcf86cd799439011"
}
```

**Action:** Save the tokens for next steps

#### 1.4 Refresh Token
```
POST http://localhost:3000/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "deviceId": "alice-phone-001"
}

Expected Status: 200 OK
Expected Response:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 1.5 Logout
```
POST http://localhost:3000/auth/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "deviceId": "alice-phone-001"
}

Expected Status: 200 OK
Expected Response:
{
  "message": "Logged out successfully"
}
```

---

### Scenario 2: Phone Number Registration

#### 2.1 Signup with Phone
```
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "phone": "+1234567890",
  "password": "Bob@12345",
  "deviceId": "bob-android-001"
}

Expected Status: 201 Created
```

#### 2.2 Verify with Phone
```
POST http://localhost:3000/auth/verify-otp
Content-Type: application/json

{
  "phone": "+1234567890",
  "otp": "654321"
}

Expected Status: 200 OK
```

#### 2.3 Login with Phone
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "phone": "+1234567890",
  "password": "Bob@12345",
  "deviceId": "bob-android-001"
}

Expected Status: 200 OK
```

---

### Scenario 3: Multi-Device Login

#### 3.1 Login on Device 1
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "charlie@example.com",
  "password": "Charlie@123",
  "deviceId": "charlie-iphone-001"
}

Expected Status: 200 OK
```

#### 3.2 Login on Device 2
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "charlie@example.com",
  "password": "Charlie@123",
  "deviceId": "charlie-ipad-002"
}

Expected Status: 200 OK
```

#### 3.3 Logout All Devices
```
POST http://localhost:3000/auth/logout-all
Authorization: Bearer <access-token-from-any-device>
Content-Type: application/json

Expected Status: 200 OK
Expected Response:
{
  "message": "Logged out from all devices successfully"
}
```

---

### Scenario 4: Error Cases

#### 4.1 Signup with Existing Email
```
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "Test@1234",
  "deviceId": "test-device"
}

Expected Status: 409 Conflict
Expected Response:
{
  "statusCode": 409,
  "message": "User with this email already exists"
}
```

#### 4.2 Invalid Password Format
```
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "email": "weak@example.com",
  "password": "weak",
  "deviceId": "test-device"
}

Expected Status: 400 Bad Request
Expected Response:
{
  "statusCode": 400,
  "message": [
    "Password must be at least 8 characters long",
    "Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special character"
  ]
}
```

#### 4.3 Invalid OTP
```
POST http://localhost:3000/auth/verify-otp
Content-Type: application/json

{
  "email": "alice@example.com",
  "otp": "000000"
}

Expected Status: 401 Unauthorized
Expected Response:
{
  "statusCode": 401,
  "message": "Invalid OTP"
}
```

#### 4.4 Wrong Password
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "WrongPassword@123",
  "deviceId": "test-device"
}

Expected Status: 401 Unauthorized
Expected Response:
{
  "statusCode": 401,
  "message": "Invalid credentials. 4 attempts remaining."
}
```

---

### Scenario 5: Brute Force Protection

#### 5.1 Multiple Failed Login Attempts
Repeat this request 5 times:
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "WrongPassword@123",
  "deviceId": "attacker-device"
}

After 5th attempt:
Expected Status: 403 Forbidden
Expected Response:
{
  "statusCode": 403,
  "message": "Account locked due to too many failed login attempts. Try again in 15 minutes."
}
```

#### 5.2 Try Login While Locked
```
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "Alice@123",
  "deviceId": "test-device"
}

Expected Status: 403 Forbidden
Expected Response:
{
  "statusCode": 403,
  "message": "Account is locked. Try again in 14 minutes."
}
```

---

### Scenario 6: Token Expiry

#### 6.1 Use Expired Access Token
Wait 16 minutes after login, then:
```
POST http://localhost:3000/auth/logout
Authorization: Bearer <expired-access-token>
Content-Type: application/json

{
  "deviceId": "test-device"
}

Expected Status: 401 Unauthorized
Expected Response:
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

#### 6.2 Use Old Refresh Token After Rotation
```
POST http://localhost:3000/auth/refresh
Content-Type: application/json

{
  "refreshToken": "<old-refresh-token>",
  "deviceId": "test-device"
}

Expected Status: 401 Unauthorized
Expected Response:
{
  "statusCode": 401,
  "message": "Invalid refresh token"
}
```

---

### Scenario 7: Invalid Input Validation

#### 7.1 Missing Required Fields
```
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "password": "Test@1234"
}

Expected Status: 400 Bad Request
Expected Response:
{
  "statusCode": 400,
  "message": "Email or phone is required"
}
```

#### 7.2 Invalid Email Format
```
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "email": "invalid-email",
  "password": "Test@1234",
  "deviceId": "test-device"
}

Expected Status: 400 Bad Request
Expected Response:
{
  "statusCode": 400,
  "message": ["Invalid email format"]
}
```

#### 7.3 Invalid Phone Format
```
POST http://localhost:3000/auth/signup
Content-Type: application/json

{
  "phone": "1234567890",
  "password": "Test@1234",
  "deviceId": "test-device"
}

Expected Status: 400 Bad Request
Expected Response:
{
  "statusCode": 400,
  "message": ["Phone must be in E.164 format (e.g., +1234567890)"]
}
```

---

## 🎯 Performance Testing

### Load Test: Concurrent Signups
- Tool: Apache Bench or Artillery
- Target: 100 concurrent requests
- Expected: All requests should succeed or fail gracefully

### Load Test: Login with Brute Force
- Tool: Artillery
- Scenario: 1000 failed login attempts
- Expected: Accounts should lock after 5 attempts

---

## 📊 Test Coverage Checklist

- ✅ Signup with email
- ✅ Signup with phone
- ✅ OTP verification
- ✅ OTP expiry
- ✅ Login with email
- ✅ Login with phone
- ✅ Token refresh
- ✅ Token rotation
- ✅ Single device logout
- ✅ Multi-device logout
- ✅ Brute force protection
- ✅ Account locking
- ✅ Password validation
- ✅ Email/phone validation
- ✅ Protected endpoints
- ✅ Unauthorized access
- ✅ Expired tokens
- ✅ Invalid tokens
- ✅ Duplicate registration
- ✅ Device tracking

---

## 🔧 Tools Recommended

1. **Postman** - For manual testing and collection management
2. **Insomnia** - Alternative REST client
3. **Thunder Client** (VS Code extension) - Lightweight REST client
4. **Artillery** - Load testing
5. **Newman** - Command-line Postman runner

## 📝 Notes

- Replace `localhost:3000` with your actual server URL
- Save tokens in environment variables for reuse
- Check console logs for OTP codes during testing
- Use unique device IDs for testing multi-device scenarios
- Test with MongoDB transaction rollback for data cleanup

---

**Happy Testing! 🚀**
