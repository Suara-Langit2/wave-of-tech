# Milestone 3 — Accounts and sessions

## What changed

The Go API now supports registration, login, logout and checking the current account. The account panel above the forum calls these routes. Visitors can still browse discussions.

- `POST /api/auth/register`: JSON `{ "username": "your_name", "password": "your password" }`. Creates an account and signs in (201).
- `POST /api/auth/login`: same JSON; signs in (200).
- `GET /api/auth/me`: returns `{ "id": 4, "username": "your_name" }` or 401 if signed out/expired.
- `POST /api/auth/logout`: JSON `{}`; revokes this session and clears its cookie (200). Other devices remain signed in.

Usernames accept 3–32 ASCII letters, numbers and underscores, with surrounding whitespace removed. Names are unique without regard to ASCII letter case. Passwords must contain 8–72 bytes and cannot contain only whitespace. Passwords are not trimmed. Non-ASCII characters can occupy multiple bytes.

Passwords use bcrypt from golang.org/x/crypto. Only the hash is stored. The random session token is kept in an HttpOnly, SameSite=Lax cookie; SQLite stores its SHA-256 hash. Sessions expire seven days after login and survive server restarts. A new login replaces any session presented by that browser. Expired rows are cleaned up on successful login/registration. The demo accounts still cannot log in: register a new username.

JSON-only authentication writes and Go's CrossOriginProtection reject browser cross-origin writes. The Vite proxy preserves the browser's Host header, so requests through localhost:5173 remain same-origin. Do not enable permissive CORS or rewrite Host without reviewing this behavior.

Registration and session creation are separate transactions: if session creation fails after the account is created, log in to that account rather than registering again.

## Run and test

The new dependency requires **Go 1.26 or later** (the installed Go 1.27.5 works).

Restart the Go server to load these routes:

```sh
cd server
go run ./cmd/server
```

In another terminal, from the forum directory:

```sh
npm run dev
```

Use the existing Vite process if it is already running.

1. Open the app and choose Register. Create a new account with a valid username and password. Your username should appear.
2. Refresh: you should remain signed in. Restart Go and refresh again: the session should still work.
3. Log out. Refresh: you should remain signed out; discussions remain visible.
4. Log in with an incorrect password: an error should appear. Correct it: login should succeed.
5. Log out, choose Register and try the same username in different capitalization: an error should appear and no duplicate account should be created.
6. Try a two-letter username, a short password, and spaces-only values: registration should fail.
7. Confirm topic navigation and the existing local practice controls still work.

Automated checks from the forum directory:

```sh
npm run build
npm run lint
cd server
go test ./...
go vet ./...
```

The Go tests use temporary databases. They verify hashing, duplicate rejection, invalid credentials, disabled demo accounts, cookies, session rotation/restart/expiry, logout revocation and origin protection. They do not alter your development database.

## Scope and next milestone

Authentication is persistent; post/comment changes are still the explicitly labelled local practice controls. Signing in does not yet apply ownership rules to those controls. The next milestone must replace them with authenticated write endpoints and enforce ownership in Go using the session's user ID, never an author supplied by the browser.

Before public deployment, add sustained login-attempt rate limiting, HTTPS, and set `COOKIE_SECURE=true`. Concurrent password operations are already capped at four, but this is not a per-user or per-IP rate limiter. Keep SQLite files out of Git. Password recovery, email verification and social login are outside this milestone.

The account panel checks the session on initial page load. An already-open page can display an old signed-in label after expiry or logout in another tab until refreshed; future authenticated write endpoints must always check the session themselves.

Implementation and tests were AI-assisted; review `server/internal/httpapi/auth.go` alongside `src/components/AuthPanel.tsx` to trace requests from the form to the database.
