# Updated build notes

This revision keeps the blue corporate visual style and removes the public “Request access” / self-registration control from the sign-in UI. It adds an expanded administrator dashboard with employee account status, last-login timestamps, account creation dates, recent backend audit events, outcomes, and source IPs.

Important: login history only appears if the backend records the corresponding audit event. Existing users and database records are not modified by this ZIP. Do not re-run schema creation against a live database without backing it up first. Corporate email links open the configured Roundcube URL; mail delivery and password-reset email require a working mail server and integration.

Start from the README.md. Configure `server/.env` and `client/.env` locally; never share these files or commit real passwords.
