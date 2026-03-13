# Database Entities Documentation

This document describes all JPA entities used in the PDF API Hub application.

**Database:** PostgreSQL 16 (via Docker container)
**Migrations:** Flyway (`db/migration/V1__initial_schema.sql`)

---

## 1. User

**Table:** `users`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/User.java`

Stores registered user accounts. Users can authenticate via email/password or social login (Google, GitHub, X). Password is nullable to support social login users who don't set a password.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique user identifier |
| `username` | VARCHAR(255) | Unique, Not Null | Unique display name used for login |
| `email` | VARCHAR(255) | Unique, Not Null | Unique email for verification and password reset |
| `password` | VARCHAR(255) | Nullable | BCrypt-encoded password. Null for social login users. |
| `profile_image` | TEXT | Nullable | Profile image URL from social login providers |
| `has_verified` | BOOLEAN | Not Null, Default: `false` | Whether the user has verified their email. Social login users are auto-verified. |
| `active` | BOOLEAN | Not Null, Default: `true` | Whether the account is active. Deactivated users cannot login. |
| `auth_type` | VARCHAR(50) | Not Null | Authentication method: `EMAIL_PASSWORD`, `GOOGLE`, `GITHUB`, or `X` |
| `created_at` | TIMESTAMP | Not Null | Account creation timestamp |

### Related Entities

- **ApiKey** — User can have multiple API keys for accessing PDF services
- **UserCredit** — One-to-one credit balance for paid API usage
- **Token** — JWT refresh tokens and email verification tokens
- **Otp** — One-time passwords for password reset
- **FreeTrialUsage** — Daily free trial usage tracking per service

---

## 2. Token

**Table:** `tokens`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/Token.java`

Stores authentication and verification tokens. Uses `token_type` to distinguish between email verification and refresh tokens. Tokens can be revoked (e.g. on logout or after email verification). Old tokens are deleted when new ones are created for the same user and type.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique token identifier |
| `token` | VARCHAR(255) | Unique, Not Null | Token value (UUID for verification, JWT string for refresh) |
| `is_revoked` | BOOLEAN | Default: `false` | Whether this token has been invalidated |
| `token_type` | VARCHAR(50) | Not Null | `EMAIL_VERIFICATION` or `REFRESH` |
| `user_id` | BIGINT | FK -> users.id, CASCADE | The user this token belongs to |
| `created_at` | TIMESTAMP | Not Null | Token creation timestamp |
| `expires_at` | TIMESTAMP | Not Null | When this token becomes invalid |

### TokenType Enum

**File:** `backend/src/main/java/com/dreamtusk/demo/enums/TokenType.java`

| Value | Expiry | Purpose |
|-------|--------|---------|
| `EMAIL_VERIFICATION` | 10 minutes | Email verification link sent after signup |
| `REFRESH` | 21 days | Refresh token to get new access tokens without re-login |

---

## 3. Otp

**Table:** `otps`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/Otp.java`

One-Time Password used for password reset flow. User requests forgot-password, a 6-digit OTP is sent to their email, user submits OTP with new password, OTP marked as used, password updated. OTPs expire after 10 minutes. Old OTPs are deleted when a new one is generated.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique OTP identifier |
| `otp` | VARCHAR(10) | Not Null | 6-digit OTP code sent to user's email |
| `is_used` | BOOLEAN | Not Null, Default: `false` | Whether this OTP has been consumed |
| `user_id` | BIGINT | FK -> users.id, CASCADE | The user who requested the password reset |
| `created_at` | TIMESTAMP | Not Null | OTP creation timestamp |
| `expires_at` | TIMESTAMP | Not Null | OTP expiration time (10 minutes from creation) |

---

## 4. ApiKey

**Table:** `api_keys`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/ApiKey.java`

API keys for authenticating requests to PDF service endpoints. Each key belongs to a user. Users can create multiple keys (e.g. for different apps). API key requests consume credits from the user's credit balance. Free trial usage is NOT available through API keys. Passed via the `X-API-Key` header.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique key identifier |
| `user_id` | BIGINT | FK -> users.id, CASCADE | The user who owns this API key |
| `api_key` | VARCHAR(255) | Unique, Not Null | Unique API key string passed in `X-API-Key` header |
| `name` | VARCHAR(255) | Not Null | User-defined name (e.g. "Production", "Testing") |
| `description` | TEXT | Nullable | Optional description for this key's purpose |
| `active` | BOOLEAN | Not Null, Default: `true` | Whether this key is active. Inactive keys are rejected. |
| `created_at` | TIMESTAMP | Not Null | Creation timestamp |
| `expires_at` | TIMESTAMP | Nullable | Optional expiration date. Null means never expires. |

### Key Methods

- **`isValid()`** — Returns `true` if the key is active and not expired.

---

## 5. UserCredit

**Table:** `user_credits`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/UserCredit.java`

Tracks the credit balance for a user. One-to-one relationship with User. Credits are the currency for paid API usage. Each PDF service has a credit cost defined in `application.yaml` (`app.services.<service>.credits`). Credits are added via purchase and deducted when the user calls a PDF service through an API key. All credit changes are logged in CreditTransaction for audit.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique identifier |
| `user_id` | BIGINT | FK -> users.id, Unique, CASCADE | The user this credit balance belongs to |
| `balance` | BIGINT | Not Null, Default: `0` | Current available credit balance |
| `total_purchased` | BIGINT | Not Null, Default: `0` | Lifetime total credits purchased |
| `total_used` | BIGINT | Not Null, Default: `0` | Lifetime total credits consumed by API usage |
| `updated_at` | TIMESTAMP | Nullable | Last update timestamp |
| `created_at` | TIMESTAMP | Not Null | Creation timestamp |

### Key Methods

- **`hasEnoughCredits(int required)`** — Returns `true` if balance >= required
- **`deduct(int amount)`** — Deducts credits after a paid API service call
- **`addCredits(long amount)`** — Adds credits after a purchase or refund

---

## 6. CreditTransaction

**Table:** `credit_transactions`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/CreditTransaction.java`

Immutable audit log of every credit balance change for a user. Each transaction records the balance after the change for easy reconciliation.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique transaction identifier |
| `user_id` | BIGINT | FK -> users.id, CASCADE | The user whose credits were affected |
| `amount` | INT | Not Null | Credit amount: positive for PURCHASE/REFUND, negative for USAGE |
| `balance_after` | BIGINT | Not Null | User's credit balance after this transaction |
| `type` | VARCHAR(50) | Not Null | Transaction type: `PURCHASE`, `USAGE`, or `REFUND` |
| `service` | VARCHAR(100) | Nullable | Service name for USAGE (e.g. "pdf-lock"). Null for purchases. |
| `description` | TEXT | Nullable | Human-readable description (e.g. "Bought 100 credits") |
| `created_at` | TIMESTAMP | Not Null | Transaction timestamp |

### TransactionType Enum

**File:** `backend/src/main/java/com/dreamtusk/demo/enums/TransactionType.java`

| Value | Amount | Description |
|-------|--------|-------------|
| `PURCHASE` | Positive | User bought credits |
| `USAGE` | Negative | Credits deducted for an API service call |
| `REFUND` | Positive | Credits returned (e.g. failed processing) |

---

## 7. FreeTrialUsage

**Table:** `free_trial_usage`
**File:** `backend/src/main/java/com/dreamtusk/demo/entity/FreeTrialUsage.java`

Tracks daily free trial usage per user per service on the website. Each row represents one user's usage of one service on one day. The daily limit per service is configured in `application.yaml` (`app.services.<service>.free-trial-limit`). Free trial is only available on the website (JWT auth). API key requests always require credits and do NOT get free trial usage.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | BIGSERIAL | PK | Unique identifier |
| `user_id` | BIGINT | FK -> users.id, CASCADE | The user who used the free trial |
| `service` | VARCHAR(100) | Not Null | Service name matching yaml key (e.g. "pdf-lock") |
| `usage_date` | DATE | Not Null | The date this usage record is for. Resets daily. |
| `upload_count` | INT | Not Null, Default: `0` | Number of uploads/operations used today |
| `created_at` | TIMESTAMP | Not Null | Record creation timestamp |

**Unique constraint:** `(user_id, service, usage_date)` — one row per user per service per day.

### Key Methods

- **`incrementCount()`** — Increments the daily usage count by 1

---

## Entity Relationship Diagram

```
+---------------------------+          +---------------------------+
|          users            |          |          tokens           |
+---------------------------+          +---------------------------+
| id (PK)                  |-----+    | id (PK)                  |
| username (UNIQUE)        |     |    | token (UNIQUE)           |
| email (UNIQUE)           |     +---<| user_id (FK)             |
| password (nullable)      |     |    | is_revoked               |
| profile_image            |     |    | token_type               |
| has_verified             |     |    | created_at               |
| active                   |     |    | expires_at               |
| auth_type                |     |    +---------------------------+
| created_at               |     |
+---------------------------+     |    +---------------------------+
                                  |    |           otps            |
                                  |    +---------------------------+
                                  |    | id (PK)                  |
                                  +---<| user_id (FK)             |
                                  |    | otp                      |
                                  |    | is_used                  |
                                  |    | created_at               |
                                  |    | expires_at               |
                                  |    +---------------------------+
                                  |
                                  |    +---------------------------+
                                  |    |        api_keys           |
                                  |    +---------------------------+
                                  |    | id (PK)                  |
                                  +---<| user_id (FK)             |
                                  |    | api_key (UNIQUE)         |
                                  |    | name                     |
                                  |    | description              |
                                  |    | active                   |
                                  |    | created_at               |
                                  |    | expires_at               |
                                  |    +---------------------------+
                                  |
                                  |    +---------------------------+
                                  |    |      user_credits         |
                                  |    +---------------------------+
                                  |    | id (PK)                  |
                                  +---<| user_id (FK, UNIQUE)     |
                                  |    | balance                  |
                                  |    | total_purchased          |
                                  |    | total_used               |
                                  |    | updated_at               |
                                  |    | created_at               |
                                  |    +---------------------------+
                                  |
                                  |    +---------------------------+
                                  |    |  credit_transactions      |
                                  |    +---------------------------+
                                  |    | id (PK)                  |
                                  +---<| user_id (FK)             |
                                  |    | amount                   |
                                  |    | balance_after            |
                                  |    | type                     |
                                  |    | service                  |
                                  |    | description              |
                                  |    | created_at               |
                                  |    +---------------------------+
                                  |
                                  |    +---------------------------+
                                  |    |    free_trial_usage       |
                                  |    +---------------------------+
                                  |    | id (PK)                  |
                                  +---<| user_id (FK)             |
                                       | service                  |
                                       | usage_date               |
                                       | upload_count             |
                                       | created_at               |
                                       | UNIQUE(user_id,service,  |
                                       |        usage_date)       |
                                       +---------------------------+
```

---

## Service Configuration (application.yaml)

Credit costs and free trial limits per service are configured in `application.yaml` under `app.services`:

```yaml
app:
  services:
    pdf-to-image:
      credits: 2
      free-trial-limit: 3
    image-to-pdf:
      credits: 2
      free-trial-limit: 3
    merge-pdf:
      credits: 3
      free-trial-limit: 2
    split-pdf:
      credits: 3
      free-trial-limit: 2
    compress-pdf:
      credits: 2
      free-trial-limit: 3
    lock-pdf:
      credits: 2
      free-trial-limit: 3
    unlock-pdf:
      credits: 2
      free-trial-limit: 3
    remove-watermark:
      credits: 5
      free-trial-limit: 2
    add-watermark:
      credits: 3
      free-trial-limit: 2
    pdf-ocr:
      credits: 5
      free-trial-limit: 2
    image-ocr:
      credits: 5
      free-trial-limit: 2
    parse-extract:
      credits: 4
      free-trial-limit: 2
    html-to-pdf:
      credits: 3
      free-trial-limit: 3
    url-to-pdf:
      credits: 3
      free-trial-limit: 3
```

**Config class:** `backend/src/main/java/com/dreamtusk/demo/config/ServiceConfig.java`

---

## Authentication & Authorization Flow

```
1. SIGNUP
   POST /api/auth/signup { username, email, password }
   -> Creates User (has_verified=false)
   -> Creates Token (EMAIL_VERIFICATION, expires 10 min)
   -> Sends verification email

2. EMAIL VERIFICATION
   POST /api/auth/verify { token }
   -> Validates token + expiry
   -> Sets has_verified = true, revokes token
   -> Auto-login: returns access + refresh tokens

3. LOGIN
   POST /api/auth/login { username, password }
   -> Validates credentials + has_verified + active
   -> Returns { token, refreshToken, username, email }

4. SOCIAL LOGIN (Clerk)
   POST /api/auth/social { clerk_token, email, username, image_url }
   -> Verifies Clerk JWT
   -> Finds or creates user (auto-verified)
   -> Returns { token, refreshToken, username, email }

5. REFRESH ACCESS TOKEN
   POST /api/auth/refresh { refreshToken }
   -> Validates refresh token in DB + expiry
   -> Returns new access token

6. FORGOT PASSWORD
   POST /api/auth/forgot-password { email }
   -> Sends 6-digit OTP to email (expires 10 min)

7. RESET PASSWORD
   POST /api/auth/reset-password { email, otp, new_password }
   -> Validates OTP -> Updates password

8. LOGOUT
   POST /api/auth/logout { refreshToken }
   -> Revokes refresh token
```

### Token Expiry Summary

| Token | Expiry | Storage |
|-------|--------|---------|
| Access Token (JWT) | 1 hour | Frontend localStorage |
| Refresh Token | 21 days | DB `tokens` table + Frontend localStorage |
| Email Verification | 10 minutes | DB `tokens` table |
| OTP | 10 minutes | DB `otps` table |

---

## PDF Service Access Flow

```
WEBSITE (Free Trial - JWT Auth):
  Logged in user -> JWT Bearer token
  -> Look up service in ServiceConfig (app.services.<name>)
  -> Check free_trial_usage for today + service
  -> upload_count < free-trial-limit? -> Process free
  -> Otherwise -> Requires credits

API (Paid - API Key Auth):
  X-API-Key header -> Resolve ApiKey -> Get User
  -> Look up service in ServiceConfig
  -> Check user_credits.balance >= credits required
  -> Deduct credits -> Log credit_transaction -> Process
  -> No free trial available via API
```

---

## Flyway Migration

Single migration file: `V1__initial_schema.sql`

Creates all 7 tables with indexes and foreign key constraints:
- `users`
- `tokens`
- `api_keys`
- `otps`
- `user_credits`
- `credit_transactions`
- `free_trial_usage`
