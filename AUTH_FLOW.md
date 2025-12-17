# 🚀 Authentication Flow Guide

## Complete Mobile + Aadhaar Authentication Flow

### Option 1: Login with Mobile Number (4-Step Process)

#### Step 1: Send OTP to Mobile
```bash
POST http://localhost:5000/auth/send-otp
Content-Type: application/json

{
  "phone": "+919876543210",
  "deviceId": "device-uuid-123"
}
```

**Response:**
```json
{
  "message": "OTP sent successfully to your mobile number"
}
```

💡 **Note:** Check console logs for the OTP code

---

#### Step 2: Verify OTP
```bash
POST http://localhost:5000/auth/verify-otp
Content-Type: application/json

{
  "phone": "+919876543210",
  "otp": "123456"
}
```

**Response:**
```json
{
  "message": "OTP verified successfully",
  "userId": "507f1f77bcf86cd799439011",
  "phone": "+919876543210",
  "requiresAadhaar": true,
  "requiresProfile": true
}
```

---

#### Step 3: Verify 12-Digit Aadhaar
```bash
POST http://localhost:5000/auth/verify-aadhaar
Content-Type: application/json

{
  "phone": "+919876543210",
  "aadhaar": "123456789012"
}
```

**Response:**
```json
{
  "message": "Aadhaar verified successfully",
  "userId": "507f1f77bcf86cd799439011",
  "phone": "+919876543210",
  "aadhaar": "123456789012",
  "requiresProfile": true
}
```

---

#### Step 4: Complete Profile
```bash
POST http://localhost:5000/auth/complete-profile/507f1f77bcf86cd799439011
Content-Type: application/json

{
  "name": "John Doe",
  "username": "johndoe123",
  "bio": "Love photography and travel",
  "email": "john@example.com",
  "referralCode": "REF123456",
  "profileImage": "https://example.com/profile.jpg"
}
```

**All fields except name and username are optional**

**Response (Login Successful):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "507f1f77bcf86cd799439011"
}
```

---

### Option 2: Demo User Login (Quick Access)

For testing without full registration:

```bash
POST http://localhost:5000/auth/demo-login
Content-Type: application/json

{
  "deviceId": "device-uuid-123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "507f1f77bcf86cd799439012"
}
```

---

## 📱 Field Validation Rules

### Required Fields
| Field | Format | Example |
|-------|--------|---------|
| **Phone** | +91 + 10 digits (Indian mobile) | `+919876543210` |
| **OTP** | 6 digits | `123456` |
| **Aadhaar** | Exactly 12 digits | `123456789012` |
| **Name** | 2-50 characters | `John Doe` |
| **Username** | 3-30 chars, alphanumeric + underscore | `johndoe123` |

### Optional Fields
| Field | Format | Example |
|-------|--------|---------|
| **Bio** | Max 150 characters | `Love photography and travel` |
| **Email** | Valid email format | `john@example.com` |
| **Referral Code** | Another user's referral code | `REF123456` |
| **Profile Image** | URL or base64 string | `https://example.com/profile.jpg` |

---

## 🔄 Token Management

### Refresh Access Token
```bash
POST http://localhost:5000/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "deviceId": "device-uuid-123"
}
```

---

## 🚪 Logout Options

### Logout from Single Device
```bash
POST http://localhost:5000/auth/logout
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "deviceId": "device-uuid-123"
}
```

### Logout from All Devices
```bash
POST http://localhost:5000/auth/logout-all
Authorization: Bearer <access-token>
```

---

## 🎯 Complete Example (JavaScript/TypeScript)

```typescript
// 1. Send OTP
const sendOtp = await fetch('http://localhost:5000/auth/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone: '+919876543210',
    deviceId: 'my-device-001'
  })
});
console.log(await sendOtp.json());
// { message: "OTP sent successfully to your mobile number" }

// 2. Verify OTP (get OTP from console logs)
const verifyOtp = await fetch('http://localhost:5000/auth/verify-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone: '+919876543210',
    otp: '123456' // From console
  })
});
const otpData = await verifyOtp.json();
console.log(otpData);
// { userId: "...", requiresAadhaar: true, requiresProfile: true }

// 3. Verify Aadhaar
const verifyAadhaar = await fetch('http://localhost:5000/auth/verify-aadhaar', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone: '+919876543210',
    aadhaar: '123456789012'
  })
});
const aadhaarData = await verifyAadhaar.json();
console.log(aadhaarData);
// { userId: "...", phone: "...", aadhaar: "...", requiresProfile: true }

// 4. Complete Profile
const completeProfile = await fetch(
  `http://localhost:5000/auth/complete-profile/${aadhaarData.userId}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'John Doe',
      username: 'johndoe123',
      bio: 'Love coding and travel!',
      email: 'john@example.com'
    })
  }
);
const loginData = await completeProfile.json();
console.log(loginData);
// { accessToken: "...", refreshToken: "...", userId: "..." }

// 5. Use access token for authenticated requests
localStorage.setItem('accessToken', loginData.accessToken);
localStorage.setItem('refreshToken', loginData.refreshToken);

// Make authenticated request
const protectedData = await fetch('http://localhost:5000/protected-endpoint', {
  headers: {
    'Authorization': `Bearer ${loginData.accessToken}`
  }
});
```

---

## 🏃 Quick Start

1. **Start MongoDB:**
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

2. **Start the application:**
   ```bash
   npm run start:dev
   ```

3. **Access Swagger docs:**
   Open browser: http://localhost:5000/api/docs

4. **Test with Demo User (fastest):**
   ```bash
   curl -X POST http://localhost:5000/auth/demo-login \
     -H "Content-Type: application/json" \
     -d '{"deviceId":"test-device"}'
   ```

---

## 🔐 Security Features

- ✅ **OTP Expiry**: 10 minutes
- ✅ **Phone Validation**: Indian mobile numbers only (+91)
- ✅ **Aadhaar Validation**: 12 digits, unique per user
- ✅ **Username Uniqueness**: Checked before profile completion
- ✅ **Email Uniqueness**: Checked if provided
- ✅ **Referral Validation**: Verified against existing users
- ✅ **JWT Tokens**: Access (15 min) + Refresh (7 days)
- ✅ **Token Rotation**: New refresh token on each refresh
- ✅ **Device Tracking**: IP and device ID logging
- ✅ **Multi-Device Support**: Login from multiple devices

---

## ❓ Common Errors

### "Phone must be a valid Indian mobile number"
- Ensure phone starts with `+91` followed by 10 digits
- First digit after +91 must be 6-9

### "Aadhaar must be exactly 12 digits"
- Aadhaar must be exactly 12 numeric digits
- No spaces or special characters

### "Username already taken"
- Choose a different username
- Usernames must be unique across all users

### "Invalid OTP"
- Check console logs for the correct OTP
- OTP expires after 10 minutes

### "Please verify OTP first"
- Complete Step 2 (OTP verification) before Aadhaar verification

---

## 📚 Full Documentation

- **Swagger UI**: http://localhost:5000/api/docs
- **API Testing Guide**: [API_TESTING.md](API_TESTING.md)
- **Full README**: [README.md](README.md)

---

**Need Help?** Check the Swagger documentation for interactive API testing!
