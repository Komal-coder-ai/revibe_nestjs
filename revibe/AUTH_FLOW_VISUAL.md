# 🔄 Authentication Flow - Visual Guide

## Mobile Number + Aadhaar Authentication

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER AUTHENTICATION FLOW                     │
└─────────────────────────────────────────────────────────────────┘

Option 1: Mobile Login (4 Steps)          Option 2: Demo Login
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━       ━━━━━━━━━━━━━━━━━━━━━

   ┌─────────────────┐                      ┌─────────────────┐
   │  Open App       │                      │  Open App       │
   │  (Public Feed)  │                      │  (Public Feed)  │
   └────────┬────────┘                      └────────┬────────┘
            │                                        │
            v                                        v
   ┌─────────────────┐                      ┌─────────────────┐
   │ Choose Login    │                      │ Click "Demo     │
   │ Method          │                      │ User Login"     │
   └────────┬────────┘                      └────────┬────────┘
            │                                        │
            v                                        v
   ┌─────────────────┐                      ┌─────────────────┐
   │ STEP 1          │                      │ Instant Login   │
   │ Enter Mobile    │                      │ ✓ Access Token  │
   │ +919876543210   │                      │ ✓ Refresh Token │
   └────────┬────────┘                      └─────────────────┘
            │
            v
   ┌─────────────────┐
   │ Receive OTP     │
   │ (SMS/Console)   │
   │ 123456          │
   └────────┬────────┘
            │
            v
   ┌─────────────────┐
   │ STEP 2          │
   │ Enter OTP       │
   │ Verify 123456   │
   └────────┬────────┘
            │
            v
   ┌─────────────────┐
   │ STEP 3          │
   │ Enter 12-digit  │
   │ Aadhaar Number  │
   │ 123456789012    │
   └────────┬────────┘
            │
            v
   ┌─────────────────┐
   │ Show Info       │
   │ Mobile: +9198...│
   │ Aadhaar: 1234...│
   └────────┬────────┘
            │
            v
   ┌─────────────────┐
   │ STEP 4          │
   │ Fill Profile:   │
   │ - Name ✓        │
   │ - Username ✓    │
   │ - Bio           │
   │ - Email         │
   │ - Referral Code │
   │ - Profile Image │
   └────────┬────────┘
            │
            v
   ┌─────────────────┐
   │ Login Success   │
   │ ✓ Access Token  │
   │ ✓ Refresh Token │
   │ ✓ Profile Done  │
   └─────────────────┘


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

                    API ENDPOINTS USED
                    
Step 1: POST /auth/send-otp
        └─> { phone, deviceId }
        
Step 2: POST /auth/verify-otp
        └─> { phone, otp }
        
Step 3: POST /auth/verify-aadhaar
        └─> { phone, aadhaar }
        
Step 4: POST /auth/complete-profile/:userId
        └─> { name, username, bio?, email?, 
              referralCode?, profileImage? }

Demo:   POST /auth/demo-login
        └─> { deviceId }

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Screen Progression

### Screen 1: Home (Public Feed)
```
┌────────────────────────────┐
│     REVIBE                 │
├────────────────────────────┤
│  [All Users' Posts]        │
│  [Public Content]          │
│                            │
│  ┌──────────────────────┐  │
│  │  Login with Mobile   │  │
│  └──────────────────────┘  │
│  ┌──────────────────────┐  │
│  │  Login as Demo User  │  │
│  └──────────────────────┘  │
└────────────────────────────┘
```

### Screen 2: Enter Mobile Number
```
┌────────────────────────────┐
│  ← Back                    │
├────────────────────────────┤
│  Enter Mobile Number       │
│                            │
│  ┌────────────────────┐    │
│  │ +91               │    │
│  └────────────────────┘    │
│                            │
│  ┌──────────────────────┐  │
│  │   Send OTP           │  │
│  └──────────────────────┘  │
└────────────────────────────┘
```

### Screen 3: Verify OTP
```
┌────────────────────────────┐
│  ← Back                    │
├────────────────────────────┤
│  Enter OTP sent to         │
│  +919876543210             │
│                            │
│  ┌───┬───┬───┬───┬───┬───┐│
│  │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 ││
│  └───┴───┴───┴───┴───┴───┘│
│                            │
│  Resend OTP (00:59)        │
│                            │
│  ┌──────────────────────┐  │
│  │   Verify OTP         │  │
│  └──────────────────────┘  │
└────────────────────────────┘
```

### Screen 4: Enter Aadhaar
```
┌────────────────────────────┐
│  ← Back                    │
├────────────────────────────┤
│  Enter Aadhaar Number      │
│  (12 digits)               │
│                            │
│  ┌────────────────────┐    │
│  │ 1234 5678 9012    │    │
│  └────────────────────┘    │
│                            │
│  🔒 Your Aadhaar is safe   │
│                            │
│  ┌──────────────────────┐  │
│  │   Verify Aadhaar     │  │
│  └──────────────────────┘  │
└────────────────────────────┘
```

### Screen 5: Profile Details
```
┌────────────────────────────┐
│  ← Back                    │
├────────────────────────────┤
│  Mobile: +919876543210     │
│  Aadhaar: ****9012         │
│                            │
│  Complete Your Profile     │
│                            │
│  [Profile Image Upload]    │
│                            │
│  Name * ─────────────────  │
│  Username * ──────────────  │
│  Bio ─────────────────────  │
│  Email ───────────────────  │
│  Referral Code ───────────  │
│                            │
│  ┌──────────────────────┐  │
│  │   Complete Profile   │  │
│  └──────────────────────┘  │
└────────────────────────────┘
```

### Screen 6: Success! (Home Feed)
```
┌────────────────────────────┐
│  ☰  REVIBE         [@user] │
├────────────────────────────┤
│  [User's Feed]             │
│  [Personalized Content]    │
│  [Full Access]             │
│                            │
│  ✓ Logged In               │
└────────────────────────────┘
```

## Required vs Optional Fields

| Field | Required | Screen | Notes |
|-------|----------|--------|-------|
| Mobile Number | ✅ Yes | Screen 2 | Must start with +91 |
| OTP | ✅ Yes | Screen 3 | 6 digits, 10-min expiry |
| Aadhaar | ✅ Yes | Screen 4 | 12 digits, unique |
| Name | ✅ Yes | Screen 5 | 2-50 characters |
| Username | ✅ Yes | Screen 5 | Unique, 3-30 chars |
| Profile Image | ❌ Optional | Screen 5 | URL or upload |
| Bio | ❌ Optional | Screen 5 | Max 150 characters |
| Email | ❌ Optional | Screen 5 | Unique if provided |
| Referral Code | ❌ Optional | Screen 5 | From another user |

## Technical Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Database
    participant SMS Service

    User->>Frontend: Enter Mobile Number
    Frontend->>Backend: POST /auth/send-otp
    Backend->>Database: Create/Update User
    Backend->>SMS Service: Send OTP
    Backend->>Frontend: OTP Sent
    
    User->>Frontend: Enter OTP
    Frontend->>Backend: POST /auth/verify-otp
    Backend->>Database: Verify OTP
    Backend->>Frontend: OTP Valid + User ID
    
    User->>Frontend: Enter Aadhaar
    Frontend->>Backend: POST /auth/verify-aadhaar
    Backend->>Database: Save Aadhaar
    Backend->>Frontend: Aadhaar Verified
    
    User->>Frontend: Fill Profile Details
    Frontend->>Backend: POST /auth/complete-profile
    Backend->>Database: Save Profile
    Backend->>Frontend: JWT Tokens
    
    Frontend->>Frontend: Store Tokens
    Frontend->>User: Show Home Feed
```

---

**Note:** This flow ensures maximum security while maintaining a smooth user experience!
