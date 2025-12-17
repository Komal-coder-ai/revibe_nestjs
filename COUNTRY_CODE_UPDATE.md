# Country Code Separation Update

## Summary
Updated authentication flow to use separate `countryCode` and `phone` fields instead of a combined phone number field.

## Schema Changes

### User Schema
```typescript
countryCode: string;  // e.g., "+91"
phone: string;        // e.g., "9876543210" (without country code)
```

**Index Update:**
- Changed from: `phone` (unique)
- Changed to: `{ countryCode: 1, phone: 1 }` (composite unique index)

## API Changes

### 1. Send OTP (POST /auth/send-otp)
**Request Body:**
```json
{
  "countryCode": "+91",
  "phone": "9876543210",
  "deviceId": "device-uuid-123"
}
```

**Validation:**
- `countryCode`: Must match pattern `^\+\d{1,4}$` (+ followed by 1-4 digits)
- `phone`: Must match pattern `^[6-9]\d{9}$` (10-digit Indian mobile number)

---

### 2. Verify OTP (POST /auth/verify-otp)
**Request Body:**
```json
{
  "countryCode": "+91",
  "phone": "9876543210",
  "otp": "123456",
  "deviceId": "device-uuid-123"
}
```

**Response (New User):**
```json
{
  "message": "OTP verified successfully",
  "userId": "507f1f77bcf86cd799439011",
  "countryCode": "+91",
  "phone": "9876543210",
  "requiresAadhaar": true,
  "requiresProfile": true
}
```

**Response (Returning User):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "507f1f77bcf86cd799439011"
}
```

---

### 3. Verify Aadhaar (POST /auth/verify-aadhaar)
**Request Body:**
```json
{
  "countryCode": "+91",
  "phone": "9876543210",
  "aadhaar": "123456789012"
}
```

**Response:**
```json
{
  "message": "Aadhaar verified successfully",
  "userId": "507f1f77bcf86cd799439011",
  "countryCode": "+91",
  "phone": "9876543210",
  "aadhaar": "123456789012",
  "requiresProfile": true
}
```

---

### 4. Complete Profile (POST /auth/complete-profile)
**No changes** - Uses userId in body, doesn't need phone

---

### 5. Demo Login (POST /auth/demo-login)
**No changes** - Automatically creates demo user with `countryCode: "+91"` and unique demo phone

---

## Repository Changes

### findUserByPhone Method
**Old Signature:**
```typescript
async findUserByPhone(phone: string): Promise<User | null>
```

**New Signature:**
```typescript
async findUserByPhone(countryCode: string, phone: string): Promise<User | null>
```

**Usage:**
```typescript
const user = await this.authRepository.findUserByPhone('+91', '9876543210');
```

---

## Benefits

1. **International Support:** Easy to support multiple countries by changing country code
2. **Better Data Structure:** Cleaner separation of concerns
3. **Flexible Validation:** Different validation rules per country
4. **Database Efficiency:** Composite index on (countryCode, phone) ensures uniqueness per country
5. **Scalability:** Easy to add country-specific features (SMS gateways, validation rules)

---

## Migration Notes

For existing data, you would need to:
1. Split existing `phone` field into `countryCode` and `phone`
2. Update indexes
3. Example migration:
   ```javascript
   // If old phone was "+919876543210"
   countryCode = "+91"
   phone = "9876543210"
   ```

---

## Testing Examples

### Indian User
```bash
# Send OTP
curl -X POST http://localhost:5000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "countryCode": "+91",
    "phone": "9876543210",
    "deviceId": "device-123"
  }'

# Verify OTP
curl -X POST http://localhost:5000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "countryCode": "+91",
    "phone": "9876543210",
    "otp": "123456",
    "deviceId": "device-123"
  }'
```

### Future: US User
```bash
# Send OTP
curl -X POST http://localhost:5000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{
    "countryCode": "+1",
    "phone": "5551234567",
    "deviceId": "device-123"
  }'
```

---

## Updated Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    AUTH FLOW WITH COUNTRY CODE               │
└─────────────────────────────────────────────────────────────┘

1. Send OTP
   POST /auth/send-otp
   { countryCode: "+91", phone: "9876543210", deviceId: "..." }
   ↓
   [System generates 6-digit OTP, valid for 10 minutes]
   ↓
   Response: { message: "OTP sent successfully" }

2. Verify OTP
   POST /auth/verify-otp
   { countryCode: "+91", phone: "9876543210", otp: "123456", deviceId: "..." }
   ↓
   [System checks OTP validity]
   ↓
   ┌─────────────────────┐
   │ New User?           │
   └─────────────────────┘
          │
          ├─ YES → Return: { requiresAadhaar: true, requiresProfile: true, countryCode, phone }
          │         Go to Step 3
          │
          └─ NO  → Return: { accessToken, refreshToken, userId }
                   LOGIN COMPLETE ✓

3. Verify Aadhaar (New Users Only)
   POST /auth/verify-aadhaar
   { countryCode: "+91", phone: "9876543210", aadhaar: "123456789012" }
   ↓
   Response: { requiresProfile: true, countryCode, phone }

4. Complete Profile (New Users Only)
   POST /auth/complete-profile
   { userId, name, username, bio, email, referralCode }
   ↓
   Response: { accessToken, refreshToken, userId }
   REGISTRATION COMPLETE ✓
```
