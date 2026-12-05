# TechCorp — Fresh Full-stack Rebuild

A React + Vite corporate website with an Express API and MySQL-backed employee/admin authentication. The original uploaded ZIP is untouched; this is a separate rebuild scaffold.

## What's included
- New responsive corporate homepage inspired by the supplied references.
- Solutions, About, Contact footer, employee portal CTA.
- Login, employee registration request flow, forgot-password request UI.
- Express API with MySQL, bcrypt password hashing, server-side sessions, rate limits, Helmet, input validation, and role checks.
- MySQL tables for users, announcements, notifications, audit logs, and password-reset tokens.
- Admin API for user listing/creation/status changes, audit logs, and announcements.
- Employee portal links to a separately hosted Roundcube instance.

## Requirements
- Node.js 20 LTS or later recommended
- MySQL 8.x
- Apache can be added as the production reverse proxy/static host after local development works.

## 1. Set up MySQL
Create a dedicated application DB user instead of using root. Example commands from a MySQL administrator session:

```sql
CREATE DATABASE techcorp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'techcorp_app'@'localhost' IDENTIFIED BY 'replace-with-a-strong-password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX ON techcorp.* TO 'techcorp_app'@'localhost';
FLUSH PRIVILEGES;
```

Then run the schema from the project root:

```bash
mysql -u root -p < server/sql/schema.sql
```

If using the separate DB account to apply schema, temporarily grant schema creation privileges as appropriate, or run schema as a DB administrator and then use the restricted app account for the API.

## 2. Configure the backend

```bash
cd server
cp .env.example .env
```

Edit `server/.env` with your MySQL values. Generate a session secret, e.g. with Node:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set `SESSION_SECRET` to the generated value. Keep `.env` private; never commit it.

Install and run:

```bash
npm install
npm run dev
```

API health check: `http://localhost:5000/api/health`.

## 3. Create the first administrator

In the same `server` folder, set these environment variables in your terminal session (use your own secure values):

- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` (minimum 12 characters)

Then run:

```bash
npm run create-admin
```

The registration endpoint only creates `employee` accounts; it never accepts a role from public registration. Create an administrator through this script or a controlled admin process.

## 4. Run the frontend

Open a second terminal:

```bash
cd client
cp .env.example .env
```

Edit `VITE_API_URL` if the API isn't at `http://localhost:5000/api`. Set `VITE_ROUNDCUBE_URL` to the URL employees can access from their browsers, for example `http://192.168.x.x/roundcube` (replace with the actual Mail Server IP and route).

Then:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Current implementation boundaries — read before demo/deployment

1. **Email delivery is not yet configured.** The forgot-password endpoint stores a hashed, expiring reset token and returns a generic response, but sending a reset link and the final token-confirmation/reset-password endpoint still need to be wired to a real, approved mail delivery method. Do not present password reset as end-to-end working until that is completed.
2. **Contact form delivery is not yet configured.** API validates input but does not claim to send email.
3. **Roundcube SSO is not implemented.** The portal opens the Roundcube URL. Website authentication does not automatically authenticate a user to Roundcube; true SSO needs a compatible identity integration and mail-server configuration.
4. **No production deployment yet.** Before exposure beyond a trusted lab, use HTTPS, production cookie settings, firewall rules, backup/restore, SMTP delivery, logging retention, and security testing. Keep MySQL bound to localhost unless there is a specific secured network design.
5. **Statistics and imagery on the public homepage are demo content.** Replace metrics with verified company figures and replace external Unsplash assets with approved/local images for a fully offline deployment.
6. **No deliberately vulnerable endpoint is included.** For SQL injection demos, create a separate isolated training target; do not weaken the real authentication routes.
7. Session table is managed by `express-mysql-session`; it is created automatically when the DB credentials allow table creation. For stricter DB permissions, pre-create/own the session table and remove schema privileges from the runtime account.

## Key routes
- `POST /api/auth/register` — employee registration
- `POST /api/auth/login` — login and server session
- `POST /api/auth/logout` — logout
- `GET /api/auth/me` — current authenticated user
- `POST /api/auth/forgot-password` — generic reset request response (delivery/reset completion pending)
- `GET /api/admin/users` — admin only
- `POST /api/admin/users` — admin only
- `PATCH /api/admin/users/:id/status` — admin only
- `GET /api/admin/audit-logs` — admin only
- `POST /api/admin/announcements` — admin only
- `GET /api/announcements` — authenticated users
- `GET /api/health` — health check

## Project structure

```text
TechCorp_Rebuild/
├── client/       # React + Vite website
├── server/       # Express API, auth, admin routes
├── server/sql/   # MySQL schema
└── README.md
```
