
# Project History & Features

## Logic & Structure Overview (AI-generated)
xxx
This project is a modular Next.js API backend with the following logic and structure:

- **Modular API Design:**
	- All API routes are grouped by module (`auth`, `user`, `admin`, `follow`) under `app/api/`.
	- Each module has its own Zod validation schemas in `lib/<module>/validator/schemas.ts`.
	- Shared libraries and utilities are in `lib/`.
	- Mongoose models for MongoDB collections are in `models/`.

- **Authentication & Profile:**
	- OTP-based and demo login flows.
	- Unique username enforcement and automatic 10-digit hexadecimal referral code generation for new users.
	- Referral code validation and tracking (stores referrer in `referredBy`).

- **Follow System:**
	- Instagram-like follow/followers/following APIs.
	- Search and pagination for followers/following lists.
	- Each user in followers/following lists includes their own followers count.

- **API Documentation:**
	- Swagger/OpenAPI docs for all endpoints, including request/response schemas and examples.
	- JWT security in docs for testing (public APIs do not require JWT).

- **Best Practices:**
	- All validation logic is modular and per-module.
	- Consistent error handling and response structure.
	- Public APIs (no JWT required for user/follow endpoints).
	- README and code kept up-to-date for maintainability.

This structure ensures scalability, maintainability, and ease of extension for future features.

## Evolution Timeline

- **Initial Setup:**
	- Bootstrapped with Next.js (`create-next-app`)
	- Basic README and Next.js starter files

- **Modular API Structure:**
	- All API routes organized by module: `auth`, `user`, `admin`, `follow`
	- Each module has its own folder under `app/api/`
	- Shared validation logic using Zod, with schemas per module in `lib/<module>/validator/schemas.ts`

- **Database Models:**
	- Mongoose models for `User` and `Follow`
	- User model includes fields for name, username, referralCode, referredBy, and more
	- Follow model supports follower/following relationships, status, and soft delete

- **Authentication & Profile:**
	- OTP-based login and demo login endpoints
	- Unique username enforcement on profile creation/update
	- Automatic 10-digit hexadecimal referral code generation for every new user
	- Referral code validation and tracking (stores referrer in `referredBy`)

- **Follow System:**
	- Instagram-like follow/followers/following APIs
	- Search and pagination for followers/following lists
	- Each user in followers/following lists includes their own followers count

- **API Documentation:**
	- Swagger/OpenAPI docs for all endpoints, including request/response schemas and examples
	- JWT security in docs for testing (public APIs do not require JWT)

- **Best Practices:**
	- All validation logic is modular and per-module
	- Consistent error handling and response structure
	- Public APIs (no JWT required for user/follow endpoints)
	- README and code kept up-to-date for maintainability

## Key Features

- Modular Next.js API backend (auth, user, admin, follow, post, comment, cloudinary)
- Zod validation per module
- Mongoose models for User, Admin, Post, Comment, Follow, Vote
- OTP and demo login flows
- Unique username and referral code logic
- Referral code validation and referral tracking
- Followers/following APIs with search, pagination, and follower count
- CRUD APIs for posts and comments, voting, likes, replies
- Cloudinary upload and delete endpoints
- Admin dashboard UI with reusable components
- Context and hooks for authentication, API, pagination, etc.
- Swagger/OpenAPI documentation for all endpoints
- Public API (no JWT required)
- Scalable, maintainable, and easy to extend
- Scalable, maintainable, and easy to extend

---
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

# Revibe API Project Structure and Flow

## Overview
This project is a modular Next.js API backend using Zod for validation, Mongoose for MongoDB, and a clear separation of concerns by module (auth, user, admin, etc.).

## Folder Structure
- `app/api/` — All API route handlers, grouped by module (auth, user, admin, etc.)
- `lib/` — Shared libraries, utilities, and now module-specific `validator` folders for Zod schemas
- `models/` — Mongoose models for MongoDB collections

## Validation Pattern
- Each module (auth, user, admin) has its own folder: `lib/<module>/validator/schemas.ts`
- All Zod schemas for a module are defined in that file
- API route files import only the schemas they need from their module's validator folder

### Example (Auth):
```ts
import { aadharSchema } from '../validator/schemas';
```

## API Route Import Patterns
- All API files use relative imports to their module's validator schemas
- Example for user update profile:
```ts
import { updateUserProfileSchema } from '../validator/schemas';
```
- Example for auth login:
```ts
import { startOtpSchema } from '../validator/schemas';
```

## Flow Example: Auth/Login
1. Request hits `app/api/auth/login/route.ts`
2. Body is validated with `startOtpSchema` from `lib/auth/validator/schemas.ts`
3. User is found/created in MongoDB
4. OTP is generated and sent
5. Response is returned

## Benefits of This Pattern
- **Separation of concerns:** Each module manages its own validation logic
- **Scalability:** Easy to add new modules or validations
- **Maintainability:** No more giant shared schema file; changes are localized

## How to Add a New Schema
1. Add your Zod schema to the appropriate `lib/<module>/validator/schemas.ts`
2. Import it in your API route file using a relative path

## Current Modules Using This Pattern
- auth
- user
- admin

## Next Steps
- Continue to keep validation logic modular
- Add new modules as needed following this pattern
- Keep README updated for future contributors
