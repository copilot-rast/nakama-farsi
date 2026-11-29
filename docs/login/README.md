# Login: methods, Google, email codes

Base plugin. Settings row `base_login_settings` (console: Project settings › «روش‌های ورود», `GET/PUT /v2/console/base/login-settings`, SETTINGS write; config transfer area `login`).

## Settings and defaults

| Setting | Default | Notes |
|---|---|---|
| `methods.{device,custom,email,google,apple,facebook,steam,gameCenter,phone}` | all on | Before-hooks on Authenticate* and Link* answer `LOGIN_METHOD_DISABLED`. Custom IDs starting `ph_` are phone login keys and follow `phone`. `facebook` covers Facebook Instant Games. Session refresh is not blocked. |
| `googleClients` | empty | `[{platform: web/android/ios, clientId, label}]`. A token is accepted when its `aud` or `azp` is in the list. |
| `emailCollision` | `link_verified` | `link_verified`: link Google to the account with the same email only when Google says `email_verified` and that account's email is verified here; otherwise `EMAIL_IN_USE`. `refuse`: always `EMAIL_IN_USE`. A second account is never made. |
| `unverifiedLogin` | true | false: email/password sign-in with the right password answers `EMAIL_NOT_VERIFIED` until the email is confirmed. The sign-up call itself still returns a session. |
| `codes.resetEnabled`, `codes.verifyEnabled` | true | `PASSWORD_RESET_DISABLED`, `EMAIL_VERIFY_DISABLED` |
| `codes.sandbox` | false | Codes go only to the server log. A sandbox email provider does the same. |
| `codes.codeLength` / `ttlSeconds` / `maxAttempts` / `resendSeconds` | 6 / 900 / 5 / 60 | |
| `codes.emailHourly` / `emailDaily` / `ipHourly` | 5 / 10 / 30 | `ipHourly` also limits each signed-in caller. Confirm calls are limited per IP to `ipHourly × maxAttempts`. |
| `codes.logoutOnReset` | true | all sessions of the account are closed after a reset |
| `codes.verifyOnReset` | true | a finished reset marks the email verified |
| `codes.verifyOnSignup` | true | an email sign-up sends a verification code |
| `templates.{reset,verify}{Subject,Body}` | fa + en | placeholders `{code}` `{minutes}` `{app}` `{email}`; bodies must contain `{code}` |

## Google

- Empty list: every Google ID token is refused with `GOOGLE_NOT_CONFIGURED` (core alone accepts a token from any app). `base_login_methods` reports `google: false` until a client ID is set.
- The hook checks the RS256 signature against Google's certificates, issuer, expiry and audience itself, then core checks again; nothing in core is relaxed. Errors: `GOOGLE_TOKEN_INVALID`, `GOOGLE_AUDIENCE_MISMATCH`, `GOOGLE_UNAVAILABLE` (certificates not reachable).
- `email_verified` false: the email is not imported.
- Values that are not JWTs (Play Games server auth codes) go to core unchanged; core exchanges them with the server's own OAuth client.
- A verified Google email that becomes the account email is marked verified.
- Core today (test `server/core_google_email_test.go`): Google sign-in with an email that already has a password account makes a second account without email. The hook prevents that.
- Tests point the certificate URL at a local fake with `NAKAMA_GOOGLE_CERTS_URL`; only loopback URLs are taken, anything else falls back to Google.

## Email codes

Verified state: table `base_email_verified` (user, email). An email counts as verified only while it equals `users.email`. Nothing is written to account metadata.

Session RPCs: `base_login_methods`, `base_email_status`, `base_email_verify_send` `{lang?}`, `base_email_verify_confirm` `{code}`, `base_password_reset_request` `{email, lang?}`, `base_password_reset_confirm` `{email, code, password}`.

Pre-login HTTP (server key as `Authorization: Basic base64(serverKey:)`, CORS open):

- `GET /v2/login/methods`
- `POST /v2/login/password-reset/request` `{email, lang?}` and `/confirm` `{email, code, password}`
- `POST /v2/login/email-verify/request` `{email, lang?}` and `/confirm` `{email, code}`

Errors are `{error, message, field?}` with the HTTP status. A request answers the same `{sent, expiresIn, resendAfter, codeLength}` whether or not the email has an account; for unknown emails a code row is stored that can never match, so attempts, expiry and limits look the same. Codes are sent in the background.

## Real Google test (needs a real web client ID)

1. Google Cloud Console › Credentials › OAuth client ID › Web application. Authorized JavaScript origins: `http://localhost:7480`. No redirect URI.
2. Console › Project settings › «روش‌های ورود» › add the ID with platform «وب», save.
3. `cd docs/login/real-google-test && python3 -m http.server 7480 --bind 127.0.0.1`
4. Open `http://localhost:7480/?client=<ID>&server=http://127.0.0.1:7450&key=<server key>`, press «Show the Google button», sign in.
5. Expect a session JSON (`token`, `refresh_token`, `created`). Then:
   - remove the ID in the console → `GOOGLE_NOT_CONFIGURED`;
   - add a different ID only → `GOOGLE_AUDIENCE_MISMATCH`;
   - sign up with email/password using the same Gmail first → `EMAIL_IN_USE`; confirm the email (`base_email_verify_send` / `_confirm`) → Google signs into that same account.
6. "Read login methods" must show `google: true` and the web ID.
