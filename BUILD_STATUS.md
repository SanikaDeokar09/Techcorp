# Build status

Created fresh UI and API scaffold. This is a starter implementation requiring local dependency installation, database configuration, and end-to-end testing in the target environment.

Implemented in source:
- React responsive homepage and sign-in/registration request UI.
- Express routes with bcrypt hashing, server-side MySQL sessions, rate limiting, validation, role-based admin routes, audit logs.
- MySQL schema and setup instructions.

Still needs completion/testing before calling production-ready:
- Full password-reset token delivery and reset confirmation endpoint.
- SMTP/contact-form delivery.
- Employee announcements/resources UI wired to live API.
- Roundcube SSO (currently external link only).
- Apache deployment configuration, HTTPS, and network verification across laptops.
- npm install/build/runtime tests on the target machine.
