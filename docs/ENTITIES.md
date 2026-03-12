# Database Entities Documentation

This document describes all JPA entities used in the PDF API Hub application.

**Database:** PostgreSQL 16 (via Docker container)
**Migrations:** Flyway (`db/migration/V1__initial_schema.sql`)

---

## 1. User

**Table:** `users`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/User.java`

Stores registered user accounts.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique user identifier |
| `username` | VARCHAR(255) | Unique, Not Null | Login username |
| `email` | VARCHAR(255) | Unique, Not Null | User email address |
| `password` | VARCHAR(255) | Not Null | BCrypt-encoded password |
| `enabled` | BOOLEAN | Not Null, Default: `false` | Whether email is verified |
| `role` | VARCHAR(50) | Not Null, Default: `'USER'` | User role (USER, ADMIN) |
| `created_at` | TIMESTAMP | Not Null | Account creation timestamp |

---

## 2. Token

**Table:** `tokens`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/Token.java`

Unified token table for both email verification and refresh tokens. Uses `token_type` enum to distinguish.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique token identifier |
| `token` | VARCHAR(255) | Unique, Not Null | UUID token value |
| `token_type` | VARCHAR(50) | Not Null | `EMAIL_VERIFICATION` or `REFRESH` |
| `user_id` | BIGINT | FK -> users.id, CASCADE | Owner of this token |
| `created_at` | TIMESTAMP | Not Null | Token creation timestamp |
| `expires_at` | TIMESTAMP | Not Null | Token expiry time |

### TokenType Enum

**File:** `backend/src/main/java/com/dreamtusk/demo/entity/TokenType.java`

| Value | Expiry | Purpose |
|-------|--------|---------|
| `EMAIL_VERIFICATION` | 30 minutes | Email verification link sent after signup |
| `REFRESH` | 21 days | Refresh token to get new access tokens without re-login |

### Key Methods

- **`isExpired()`** — Returns `true` if current time is after `expiresAt`

---

## 3. ApiKey

**Table:** `api_keys`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/ApiKey.java`

Stores API keys for programmatic access to PDF processing endpoints.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique key identifier |
| `api_key` | VARCHAR(255) | Unique, Not Null | Key value (`pk_` + Base64 random) |
| `name` | VARCHAR(255) | Not Null | Human-readable name |
| `description` | TEXT | Nullable | Optional description |
| `active` | BOOLEAN | Not Null, Default: `true` | Active status |
| `request_count` | BIGINT | Not Null, Default: `0` | Requests made |
| `request_limit` | BIGINT | Not Null, Default: `1000` | Max allowed requests |
| `created_at` | TIMESTAMP | Not Null | Creation timestamp |
| `expires_at` | TIMESTAMP | Nullable | Optional expiry date |
| `last_used_at` | TIMESTAMP | Not Null | Last usage timestamp |

### Key Methods

- **`isValid()`** — `active && !expired && requestCount < requestLimit`
- **`incrementRequestCount()`** — `requestCount++` and updates `lastUsedAt`

---

## Entity Relationship Diagram

```
+---------------------------+         +---------------------------+
|          users            |         |          tokens           |
+---------------------------+         +---------------------------+
| id (PK)                  |----+    | id (PK)                  |
| username (UNIQUE)        |    |    | token (UNIQUE)           |
| email (UNIQUE)           |    +---<| user_id (FK -> users.id) |
| password                 |         | token_type (ENUM)        |
| enabled                  |         | created_at               |
| role                     |         | expires_at               |
| created_at               |         +---------------------------+
+---------------------------+
                                      token_type: EMAIL_VERIFICATION
+---------------------------+                     REFRESH
|        api_keys           |
+---------------------------+
| id (PK)                  |
| api_key (UNIQUE)         |
| name                     |
| description              |
| active                   |
| request_count            |
| request_limit            |
| created_at               |
| expires_at               |
| last_used_at             |
+---------------------------+
```

---

## Authentication Flow

```
1. SIGNUP
   POST /api/auth/signup { username, email, password }
   -> Creates User (enabled=false)
   -> Creates Token (EMAIL_VERIFICATION, expires 30 min)
   -> Sends verification email

   IF USER EXISTS (unverified):
   -> Returns { needsVerification: true } with "Resend" option

2. RESEND VERIFICATION
   POST /api/auth/resend-verification { email }
   -> Deletes old EMAIL_VERIFICATION tokens for user
   -> Creates new Token (EMAIL_VERIFICATION, expires 30 min)
   -> Sends new email

3. EMAIL VERIFICATION
   GET /api/auth/verify?token=<uuid>
   -> Validates token type + expiry
   -> Sets User.enabled = true
   -> Deletes all EMAIL_VERIFICATION tokens for user

4. LOGIN
   POST /api/auth/login { username, password }
   -> Validates credentials + enabled=true
   -> Generates JWT access token (1 hour)
   -> Creates Token (REFRESH, expires 21 days)
   -> Returns { token, refreshToken, username, email }

5. REFRESH ACCESS TOKEN
   POST /api/auth/refresh { refreshToken }
   -> Validates refresh token in DB + checks expiry
   -> Generates new JWT access token (1 hour)
   -> Returns { token, refreshToken }

   IF REFRESH TOKEN EXPIRED:
   -> Returns 401 -> Frontend redirects to /login

6. LOGOUT
   POST /api/auth/logout { refreshToken }
   -> Deletes refresh token from DB

7. AUTHENTICATED REQUESTS
   Header: "Authorization: Bearer <access_token>"
   -> JwtAuthenticationFilter validates JWT
   -> If expired: frontend auto-calls /refresh
   -> If refresh also expired: redirect to /login
```

### Token Expiry Summary

| Token | Expiry | Storage |
|-------|--------|---------|
| Access Token (JWT) | 1 hour | Frontend localStorage |
| Refresh Token | 21 days | DB `tokens` table + Frontend localStorage |
| Email Verification | 30 minutes | DB `tokens` table |

---

## Flyway Migration

Single migration file: `V1__initial_schema.sql`

Creates all 3 tables (`users`, `tokens`, `api_keys`) with indexes and foreign key constraints.

Future schema changes: add `V2__description.sql`, `V3__description.sql`, etc.

---

## API Endpoints Summary

### Public Endpoints (No auth required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login, get access + refresh tokens |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Invalidate refresh token |
| POST | `/api/auth/resend-verification` | Resend verification email |
| GET | `/api/auth/verify?token=xxx` | Verify email via link |
| GET | `/swagger-ui/**` | Swagger UI |
| GET | `/api-docs/**` | OpenAPI docs |

### Protected Endpoints (JWT required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/pdf/merge` | Merge multiple PDFs |
| POST | `/api/pdf/split` | Split PDF into parts |
| POST | `/api/pdf/compress` | Compress PDF |
| POST | `/api/pdf/watermark` | Add watermark to PDF |
| POST | `/api/pdf/encrypt` | Encrypt PDF with password |
| POST | `/api/pdf/decrypt` | Decrypt PDF |
| GET | `/api/files/download/{fileName}` | Download processed file |
| POST | `/api/keys` | Create API key |
| GET | `/api/keys` | List all API keys |
| GET | `/api/keys/{id}` | Get API key by ID |
| DELETE | `/api/keys/{id}/revoke` | Revoke API key |
| DELETE | `/api/keys/{id}` | Delete API key |
