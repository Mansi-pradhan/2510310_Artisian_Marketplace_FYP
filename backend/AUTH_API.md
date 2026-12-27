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

- `POST /api/auth/register` accepts `name`, `email`, `password`, and optional `role` (`buyer` or `seller`, default `buyer`). It sends a 6-digit email verification code and returns `requiresOtp: true`.
- `POST /api/auth/verify-otp` accepts only `email` and `otp`. A valid code verifies the email and returns `{ user, token }`. No purpose field is required.
- `POST /api/auth/resend-registration-otp` accepts `email` and resends a pending registration code after a 60-second cooldown.
- `POST /api/auth/login` accepts `email` and `password`. Once the email is verified, login returns `{ user, token }` directly; login does not use OTP.
- `GET /api/auth/me` returns the authenticated user. Send `Authorization: Bearer <token>`.

Registration codes expire after 10 minutes and allow up to 5 verification attempts. Validation failures return `400` with field-level errors.

## Admin account

Public registration cannot assign the admin role. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` (at least 12 characters with uppercase, lowercase, number, and symbol) in `backend/.env`, then run `npm run create-admin` from `backend/`. The script creates a verified admin account; if the email already exists, it promotes that account without changing its password.

Use `authenticate` and `authorize("admin")` to protect administrator routes. Admin accounts use the standard email and password login flow.

## Marketplace roles

- Buyers can browse products, add products to their bag, book learning courses, and submit custom order requests.
- Sellers can create, pause, and remove their own product listings and courses. They can reply to custom requests matched to their product or course craft categories.
- Admins can view all marketplace records, manage the catalog, reply to custom requests, and change member roles from the admin overview.
- Existing `customer` and `artisan` accounts are migrated to `buyer` and `seller` when the backend starts.

Seller listing endpoints require a seller or admin bearer token:

- `GET /api/products/mine`, `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id`
- `GET /api/workshops/mine`, `POST /api/workshops`, `PATCH /api/workshops/:id`, `DELETE /api/workshops/:id`

Admin overview endpoints require an admin bearer token:

- `GET /api/admin/overview`
- `PATCH /api/admin/users/:id/role` with `{ "role": "buyer" | "seller" | "admin" }`
