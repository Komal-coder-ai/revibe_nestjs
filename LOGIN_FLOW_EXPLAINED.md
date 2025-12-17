# 🔄 Login Flow - New User vs Returning User

## Two Different Flows Based on User Status

### 🆕 First Time User (New Registration)

```
Step 1: Send OTP
POST /auth/send-otp
{
  "phone": "+919876543210",
  "deviceId": "device-123"
}
Response: { "message": "OTP sent successfully" }

↓

Step 2: Verify OTP
POST /auth/verify-otp
{
  "phone": "+919876543210",
  "otp": "123456",
  "deviceId": "device-123"
}
Response: {
  "message": "OTP verified successfully",
  "userId": "507f1f77bcf86cd799439011",
  "phone": "+919876543210",
  "requiresAadhaar": true,      ← Need to enter Aadhaar
  "requiresProfile": true        ← Need to complete profile
}

↓

Step 3: Verify Aadhaar
POST /auth/verify-aadhaar
{
  "phone": "+919876543210",
  "aadhaar": "123456789012"
}
Response: {
  "message": "Aadhaar verified successfully",
  "userId": "507f1f77bcf86cd799439011",
  "phone": "+919876543210",
  "aadhaar": "123456789012",
  "requiresProfile": true
}

↓

Step 4: Complete Profile
POST /auth/complete-profile/507f1f77bcf86cd799439011
{
  "name": "John Doe",
  "username": "johndoe123",
  "bio": "Love coding!",
  "email": "john@example.com",
  "referralCode": "REF123456",
  "profileImage": "https://..."
}
Response: {
  "accessToken": "eyJhbGci...",   ← Login Success!
  "refreshToken": "eyJhbGci...",
  "userId": "507f1f77bcf86cd799439011"
}
```

---

### 🔁 Returning User (Already Registered)

```
Step 1: Send OTP
POST /auth/send-otp
{
  "phone": "+919876543210",
  "deviceId": "device-123"
}
Response: { "message": "OTP sent successfully" }

↓

Step 2: Verify OTP (Auto Login!)
POST /auth/verify-otp
{
  "phone": "+919876543210",
  "otp": "123456",
  "deviceId": "device-123"
}
Response: {
  "accessToken": "eyJhbGci...",   ← Logged in directly!
  "refreshToken": "eyJhbGci...",
  "userId": "507f1f77bcf86cd799439011"
}

✅ Done! User is logged in.
No need to re-enter Aadhaar or profile details!
```

---

## Visual Comparison

```
NEW USER                          RETURNING USER
────────                          ──────────────

1. Send OTP                       1. Send OTP
   ↓                                 ↓
2. Verify OTP                     2. Verify OTP
   ↓                                 ↓
3. Enter Aadhaar                  ✅ LOGGED IN!
   ↓
4. Fill Profile
   ↓
5. Get Tokens
   ↓
✅ LOGGED IN!
```

---

## How It Works (Backend Logic)

```typescript
// When verifying OTP, check user status:

if (user.aadhaar && user.isProfileComplete) {
  // User has completed registration before
  // Return tokens immediately (logged in!)
  return {
    accessToken: "...",
    refreshToken: "...",
    userId: "..."
  };
} else {
  // New user - needs to complete registration
  return {
    message: "OTP verified successfully",
    requiresAadhaar: !user.aadhaar,
    requiresProfile: !user.isProfileComplete
  };
}
```

---

## Frontend Implementation Guide

```javascript
// Step 1: Send OTP
const sendOtpResponse = await fetch('/auth/send-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone: '+919876543210',
    deviceId: 'my-device-001'
  })
});

// Step 2: Verify OTP
const verifyOtpResponse = await fetch('/auth/verify-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone: '+919876543210',
    otp: '123456',
    deviceId: 'my-device-001'
  })
});

const otpResult = await verifyOtpResponse.json();

// Check if user needs to complete registration
if (otpResult.accessToken) {
  // ✅ Returning user - logged in directly!
  localStorage.setItem('accessToken', otpResult.accessToken);
  localStorage.setItem('refreshToken', otpResult.refreshToken);
  // Navigate to home page
  navigateTo('/home');
  
} else if (otpResult.requiresAadhaar) {
  // 🆕 New user - show Aadhaar screen
  navigateTo('/verify-aadhaar', { userId: otpResult.userId });
  
} else if (otpResult.requiresProfile) {
  // Profile needed - show profile form
  navigateTo('/complete-profile', { userId: otpResult.userId });
}
```

---

## Screen Navigation Logic

### New User Flow:
```
Home Screen (Public Feed)
    ↓
Login Screen (Enter Mobile)
    ↓
OTP Screen (Enter OTP)
    ↓
Aadhaar Screen (Enter 12-digit Aadhaar)
    ↓
Profile Screen (Fill Name, Username, etc.)
    ↓
Home Screen (Logged In)
```

### Returning User Flow:
```
Home Screen (Public Feed)
    ↓
Login Screen (Enter Mobile)
    ↓
OTP Screen (Enter OTP)
    ↓
Home Screen (Logged In) ✅
```

---

## Testing Both Scenarios

### Test 1: New User Registration
```bash
# 1. Send OTP
curl -X POST http://localhost:5000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919876543210","deviceId":"test-device"}'

# 2. Verify OTP (check console for OTP)
curl -X POST http://localhost:5000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919876543210","otp":"123456","deviceId":"test-device"}'
# Response: { requiresAadhaar: true, requiresProfile: true }

# 3. Verify Aadhaar
curl -X POST http://localhost:5000/auth/verify-aadhaar \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919876543210","aadhaar":"123456789012"}'

# 4. Complete Profile
curl -X POST http://localhost:5000/auth/complete-profile/USER_ID \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","username":"johndoe123"}'
# Response: { accessToken: "...", refreshToken: "..." }
```

### Test 2: Returning User Login
```bash
# 1. Send OTP (same phone as before)
curl -X POST http://localhost:5000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919876543210","deviceId":"test-device"}'

# 2. Verify OTP (check console for OTP)
curl -X POST http://localhost:5000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919876543210","otp":"123456","deviceId":"test-device"}'
# Response: { accessToken: "...", refreshToken: "..." } ✅ Logged in!
```

---

## Summary

✅ **New User**: Mobile → OTP → Aadhaar → Profile → Tokens  
✅ **Returning User**: Mobile → OTP → Tokens (Auto Login!)  

The system automatically detects if a user has already completed registration and logs them in directly after OTP verification. No need to re-enter Aadhaar or profile details!

---

**This is exactly how modern apps like WhatsApp, Telegram work!** 🚀
