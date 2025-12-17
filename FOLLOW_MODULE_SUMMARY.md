# MODULE 3 - FOLLOW/UNFOLLOW SYSTEM
====================================================

## Implementation Complete ✅

### Features Implemented:
1. ✅ Follow/Unfollow users
2. ✅ Follow requests for private accounts
3. ✅ Accept/Reject follow requests
4. ✅ Remove followers
5. ✅ Followers & Following lists with pagination
6. ✅ Follow statistics (counts)
7. ✅ Check follow status
8. ✅ Pending requests list
9. ✅ Soft delete for follow records
10. ✅ Prevent duplicate follow records
11. ✅ Private/Public account support

### API Endpoints:

#### Follow Actions:
- `POST /follow/followUser` - Follow a user (sends request if private, follows directly if public)
- `POST /follow/unfollowUser` - Unfollow a user
- `POST /follow/removeFollower` - Remove a follower from your list

#### Follow Requests (Private Accounts):
- `POST /follow/acceptRequest` - Accept a pending follow request
- `POST /follow/rejectRequest` - Reject a pending follow request
- `GET /follow/pendingRequests?page=1&limit=20` - Get list of pending follow requests

#### Follow Lists:
- `GET /follow/followers/:userId?page=1&limit=20` - Get followers list
- `GET /follow/following/:userId?page=1&limit=20` - Get following list

#### Follow Statistics:
- `GET /follow/stats/:userId` - Get follow stats (followers count, following count, pending requests)
- `GET /follow/checkStatus/:followingId` - Check if you're following a user

### Response Format:
All responses follow the standard format:
```json
{
  "data": {
    "status": true/false,
    "message": "...",
    ...additionalFields
  }
}
```

### Schema Structure:

**Follow Schema:**
- `followerId` - User who is following
- `followingId` - User being followed
- `status` - pending/accepted/rejected
- `isDeleted` - Soft delete flag
- `deletedAt` - Soft delete timestamp
- Timestamps: `createdAt`, `updatedAt`

**Indexes:**
- Compound unique index: `(followerId, followingId)`
- Query indexes: `(followerId, status, isDeleted)`, `(followingId, status, isDeleted)`

### User Schema Updates:
- Added `isPrivate` field to User schema (default: false)
  - When true, follow requests need approval
  - When false, users are followed directly

### Business Logic:

1. **Follow User:**
   - Cannot follow yourself
   - Checks if user exists and not deleted
   - Prevents duplicate follows
   - For private accounts: Creates PENDING follow request
   - For public accounts: Creates ACCEPTED follow record

2. **Unfollow User:**
   - Soft deletes the follow record
   - Works for both accepted and pending follows

3. **Accept/Reject Requests:**
   - Only available for pending requests
   - Accept: Changes status from PENDING to ACCEPTED
   - Reject: Soft deletes the follow request

4. **Remove Follower:**
   - Soft deletes the follow record
   - Removes user from your followers list

5. **Lists & Counts:**
   - Only counts ACCEPTED follows for stats
   - Pagination support (default: 20 per page)
   - Excludes soft-deleted records

### Database Queries:
- Atomic updates using MongoDB operations
- Aggregation for counts
- Populated queries for user details
- Efficient indexing for performance

### Security Features:
- All follow operations wrapped in try-catch
- Returns `status: false` with error message on failure
- Validates user existence
- Checks for deleted accounts
- Prevents self-follow

### Files Created:
1. `src/follow/schemas/follow.schema.ts` - Follow schema with indexes
2. `src/follow/dto/follow.dto.ts` - Request DTOs
3. `src/follow/dto/follow-response.dto.ts` - Response DTOs
4. `src/follow/follow.repository.ts` - Database operations
5. `src/follow/follow.service.ts` - Business logic with try-catch
6. `src/follow/follow.controller.ts` - REST API endpoints
7. `src/follow/follow.module.ts` - NestJS module

### Updated Files:
1. `src/auth/schemas/user.schema.ts` - Added `isPrivate` field
2. `src/app.module.ts` - Imported FollowModule

### Usage Examples:

**Follow a public user:**
```bash
POST /follow/followUser
Body: { "followingId": "507f1f77bcf86cd799439011" }
Response: { "data": { "status": true, "message": "User followed successfully", "followStatus": "accepted" } }
```

**Follow a private user:**
```bash
POST /follow/followUser
Body: { "followingId": "507f1f77bcf86cd799439011" }
Response: { "data": { "status": true, "message": "Follow request sent successfully", "followStatus": "pending" } }
```

**Accept follow request:**
```bash
POST /follow/acceptRequest
Body: { "followerId": "507f1f77bcf86cd799439011" }
Response: { "data": { "status": true, "message": "Follow request accepted successfully" } }
```

**Get followers:**
```bash
GET /follow/followers/507f1f77bcf86cd799439011?page=1&limit=20
Response: {
  "data": {
    "status": true,
    "message": "Followers retrieved successfully",
    "followers": [...],
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

**Get stats:**
```bash
GET /follow/stats/507f1f77bcf86cd799439011
Response: {
  "data": {
    "status": true,
    "message": "Follow stats retrieved successfully",
    "followersCount": 100,
    "followingCount": 150,
    "pendingRequestsCount": 5
  }
}
```

### Next Steps:
- Test all endpoints
- Enable JWT authentication (currently commented out)
- Add rate limiting for follow/unfollow actions
- Add notifications for follow requests
- Consider adding block feature integration
