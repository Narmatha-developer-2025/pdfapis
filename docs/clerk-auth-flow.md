# Clerk Authentication Flow

## Overview

This project uses **Clerk as a social identity provider only**. Clerk handles social authentication (Google, GitHub, X/Twitter), while the backend issues its own JWT tokens for API access. Clerk is NOT used for session management.

```
Clerk (Social Auth) → Backend verifies Clerk JWT → Backend issues App JWT → Frontend uses App JWT
```

---

## Architecture

### Dual Auth System

| Auth Method | Flow |
|---|---|
| **Email/Password** | Signup → Email verification → Login → App JWT |
| **Social Login (Clerk)** | Clerk widget → Clerk JWT → Backend exchange → App JWT |

Both methods result in the same app-level JWT tokens stored in `localStorage`.

### Token Types

| Token | Issued By | Algorithm | Expiration | Purpose |
|---|---|---|---|---|
| Clerk JWT | Clerk | RS256 | Short-lived | Prove social identity to backend |
| Access Token | Backend (JwtService) | HS256 | 1 hour | Authenticate API requests |
| Refresh Token | Backend (JwtService) | HS256 | 21 days | Get new access tokens |

---

## Social Login Flow (Step by Step)

```
┌──────────────┐     ┌───────────┐     ┌──────────────┐
│   Frontend   │     │   Clerk   │     │   Backend    │
└──────┬───────┘     └─────┬─────┘     └──────┬───────┘
       │                   │                  │
  1.   │ User clicks       │                  │
       │ "Continue with    │                  │
       │  Google" on       │                  │
       │  <SignIn> widget  │                  │
       │──────────────────>│                  │
       │                   │                  │
  2.   │                   │ Clerk opens      │
       │                   │ Google OAuth     │
       │                   │ popup, user      │
       │                   │ authenticates    │
       │                   │                  │
  3.   │  Redirect to      │                  │
       │  /sso-callback    │                  │
       │<──────────────────│                  │
       │                   │                  │
  4.   │ getToken() →      │                  │
       │ gets Clerk JWT    │                  │
       │<──────────────────│                  │
       │                   │                  │
  5.   │ POST /api/auth/social               │
       │ { clerk_token: "eyJ..." }           │
       │─────────────────────────────────────>│
       │                   │                  │
  6.   │                   │    Fetch JWKS    │
       │                   │<─────────────────│
       │                   │ Return public    │
       │                   │ keys (RS256)     │
       │                   │─────────────────>│
       │                   │                  │
  7.   │                   │     Verify JWT   │
       │                   │     signature,   │
       │                   │     extract      │
       │                   │     claims       │
       │                   │                  │
  8.   │                   │     Find/create  │
       │                   │     user by      │
       │                   │     email        │
       │                   │                  │
  9.   │                   │     Generate     │
       │                   │     access +     │
       │                   │     refresh      │
       │                   │     tokens       │
       │                   │                  │
  10.  │ 200 OK                               │
       │ { token, refresh_token,              │
       │   username, email }                  │
       │<─────────────────────────────────────│
       │                   │                  │
  11.  │ Store in          │                  │
       │ localStorage      │                  │
       │ → redirect to     │                  │
       │   /tools          │                  │
       │                   │                  │
  12.  │ All API requests include:            │
       │ Authorization: Bearer <access_token> │
       │─────────────────────────────────────>│
```

---

## Frontend Components

### 1. ClerkProvider (`app/layout.tsx`)

Wraps the entire app. Provides Clerk context (auth state, hooks) to all pages.

```tsx
<ClerkProvider>
  <html lang="en">
    <body>{children}</body>
  </html>
</ClerkProvider>
```

### 2. Login Page (`app/login/page.tsx`)

Split layout — two columns:
- **Left:** Custom email/password login form (calls `POST /api/auth/login`)
- **Right:** Clerk `<SignIn>` widget with `forceRedirectUrl="/sso-callback"`

The Clerk widget is styled via `appearance` prop to match the app's design system (shadcn/tailwind).

### 3. Signup Page (`app/signup/page.tsx`)

Same split layout:
- **Left:** Custom signup form (calls `POST /api/auth/signup`)
- **Right:** Clerk `<SignUp>` widget with `forceRedirectUrl="/sso-callback"`

### 4. SSO Callback Page (`app/sso-callback/page.tsx`)

The bridge between Clerk and the backend. After Clerk authenticates the user:

1. Waits for Clerk to fully load (`isAuthLoaded`, `isUserLoaded`)
2. Gets the Clerk session JWT via `getToken()`
3. Sends it to `POST /api/auth/social` with `{ clerk_token: "..." }`
4. Receives app JWT tokens from backend
5. Stores tokens in `localStorage` via `setAuth()`
6. Redirects to `/tools`

Uses `sessionStorage` flag to prevent duplicate API calls (React strict mode).

### 5. Auth Utilities (`lib/auth.ts`)

localStorage-based token management:

| Function | Purpose |
|---|---|
| `setAuth(token, refreshToken, user)` | Store all auth data |
| `getToken()` | Get access token |
| `getRefreshToken()` | Get refresh token |
| `getUser()` | Get user object `{ username, email }` |
| `clearAuth()` | Remove all auth data (logout) |
| `isAuthenticated()` | Check if token exists |

### 6. API Client (`lib/api.ts`)

Axios instance with interceptors:

- **Request interceptor:** Attaches `Authorization: Bearer <token>` header
- **Response interceptor:** On 401, automatically refreshes the access token using the refresh token, then retries the failed request. Queues concurrent requests during refresh.

---

## Backend Components

### 1. AuthController (`controller/AuthController.java`)

`POST /api/auth/social` endpoint:
- Receives `{ "clerk_token": "..." }`
- Validates token is present
- Delegates to `AuthService.socialLogin()`
- Returns `AuthResponse` with app tokens

### 2. ClerkService (`service/ClerkService.java`)

Verifies Clerk JWTs using Clerk's public keys:

- On startup (`@PostConstruct`): Fetches JWKS from Clerk's endpoint
- `verifyToken(token)`: Verifies RS256 signature and extracts claims
- Returns `Map<String, Object>` of claims or `null` if verification fails
- JWKS URL configured in `application.yaml` → `app.clerk.jwks-url`

### 3. AuthService (`service/AuthService.java`)

`socialLogin(clerkToken)` method:

1. **Verify** — Calls `clerkService.verifyToken(clerkToken)`
2. **Extract claims** — Gets `email`, `username`, `image_url`, `provider`
   - Falls back to `email_addresses` array if `email` claim is missing
3. **Determine auth type** — Maps provider to enum: `GOOGLE`, `GITHUB`, `X`
4. **Find or create user:**
   - Looks up user by email
   - If not found: creates new user with `hasVerified=true`, `active=true`, no password
   - If found: updates profile image if missing
5. **Check account status** — Rejects deactivated accounts
6. **Issue tokens** — Generates access + refresh tokens, saves refresh token to DB
7. **Return response** — `{ token, refresh_token, username, email }`

### 4. JwtAuthenticationFilter (`config/JwtAuthenticationFilter.java`)

Spring Security filter for authenticating API requests:

1. Extracts `Authorization: Bearer <token>` header
2. Validates the app JWT (HS256, checks expiry)
3. Loads user from DB
4. Sets Spring Security context
5. **Skips** all `/api/auth/*` endpoints (they're public)

### 5. SecurityConfig (`config/SecurityConfig.java`)

- **Public endpoints:** `/api/auth/**`, Swagger docs
- **Protected endpoints:** `/api/pdf/**`, `/api/keys/**`, `/api/files/**`
- Stateless sessions (no server-side sessions)
- CORS: allows `http://localhost:3000`

---

## User Entity

| Field | Type | Notes |
|---|---|---|
| `id` | Long | Auto-increment PK |
| `username` | String | Unique |
| `email` | String | Unique |
| `password` | String | BCrypt hash, **null for social login users** |
| `profileImage` | String | From social provider |
| `hasVerified` | Boolean | `true` for social login, requires email verification for password users |
| `active` | Boolean | Account status |
| `authType` | Enum | `EMAIL_PASSWORD`, `GOOGLE`, `GITHUB`, `X` |
| `createdAt` | Timestamp | Auto-set |

---

## Token Refresh Flow

When an API request returns 401 (access token expired):

```
Frontend                          Backend
   │                                │
   │ API request (expired token)    │
   │───────────────────────────────>│
   │                                │
   │ 401 Unauthorized               │
   │<───────────────────────────────│
   │                                │
   │ POST /api/auth/refresh         │
   │ { refresh_token: "..." }       │
   │───────────────────────────────>│
   │                                │
   │ { token: "<new access token>", │
   │   refresh_token: "..." }       │
   │<───────────────────────────────│
   │                                │
   │ Update localStorage            │
   │ Retry original request         │
   │───────────────────────────────>│
```

---

## Configuration

### Frontend

Clerk is used in **keyless mode** — no `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` or `CLERK_SECRET_KEY` env vars needed. Clerk auto-generates temporary keys.

### Backend (`application.yaml`)

```yaml
app:
  clerk:
    jwks-url: https://bursting-monkey-89.clerk.accounts.dev/.well-known/jwks.json
  jwt:
    secret: <base64-encoded-secret>
    access-expiration: 3600000      # 1 hour
    refresh-expiration-days: 21
```

---

## Security Features

1. **Dual-layer JWT verification** — Clerk JWT (RS256) verified separately from app JWT (HS256)
2. **No password for social users** — Social login users cannot use password login
3. **Email uniqueness** — One email = one account across all auth methods
4. **Server-side refresh token tracking** — Tokens stored in DB, can be revoked on logout
5. **Stateless API authentication** — No server sessions, each request validated independently
6. **Automatic token refresh** — Transparent to the user, handled by Axios interceptor

---

## File Locations

### Frontend
- `app/layout.tsx` — ClerkProvider setup
- `app/login/page.tsx` — Login page with Clerk `<SignIn>`
- `app/signup/page.tsx` — Signup page with Clerk `<SignUp>`
- `app/sso-callback/page.tsx` — Clerk → Backend token exchange
- `lib/auth.ts` — localStorage auth utilities
- `lib/api.ts` — Axios client with token interceptors

### Backend
- `controller/AuthController.java` — `/api/auth/social` endpoint
- `service/ClerkService.java` — Clerk JWT verification (RS256/JWKS)
- `service/AuthService.java` — Social login user logic
- `service/JwtService.java` — App JWT generation (HS256)
- `config/JwtAuthenticationFilter.java` — Request authentication filter
- `config/SecurityConfig.java` — Spring Security config
- `entity/User.java` — User entity with `authType` field
- `entity/Token.java` — Refresh token persistence
- `enums/AuthType.java` — `EMAIL_PASSWORD`, `GOOGLE`, `GITHUB`, `X`
