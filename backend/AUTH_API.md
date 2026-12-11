# Authentication API

Configure these values in `backend/.env`:

```env
JWT_SECRET=use-a-long-random-secret
JWT_EXPIRES_IN=1d
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=Artisan Marketplace <no-reply@example.com>
```

Use credentials from your SMTP provider. Do not commit real secrets. SMTP port 465 uses secure TLS automatically; set `SMTP_SECURE=true` when your provider requires it.

## Registration and login

- `POST /api/auth/register` accepts `name`, `email`, `password`, and optional `role` (`customer` or `artisan`). It sends a 6-digit email verification code and returns `requiresOtp: true`.
- `POST /api/auth/verify-otp` accepts only `email` and `otp`. A valid code verifies the email and returns `{ user, token }`. No purpose field is required.
- `POST /api/auth/resend-registration-otp` accepts `email` and resends a pending registration code after a 60-second cooldown.
- `POST /api/auth/login` accepts `email` and `password`. Once the email is verified, login returns `{ user, token }` directly; login does not use OTP.
- `GET /api/auth/me` returns the authenticated user. Send `Authorization: Bearer <token>`.

Registration codes expire after 10 minutes and allow up to 5 verification attempts. Validation failures return `400` with field-level errors.

## Admin account

Public registration cannot assign the admin role. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` (at least 12 characters with uppercase, lowercase, number, and symbol) in `backend/.env`, then run `npm run create-admin` from `backend/`. The script creates a verified admin account; if the email already exists, it promotes that account without changing its password.

Use `authenticate` and `authorize("admin")` to protect administrator routes. Admin accounts use the standard email and password login flow.
