# Wave of Tech

A discussion forum for technology enthusiasts, developed for the CVWO AY26/27 assignment.

## Project status

The current frontend prototype supports:
- Browsing posts by topic
- Opening individual discussions
- Creating, editing and removing posts locally
- Adding comments to individual posts

Topics, posts and comments now load from a persistent SQLite database through Go.
The existing practice write controls still change React state only and reset on refresh.
Registration, login and logout now use persistent accounts and sessions.
Persistent forum write endpoints and ownership enforcement are the next milestone.

## Technology

- Frontend: React, TypeScript and Vite
- Backend: Go
- Database: SQLite

## Run the frontend

From the project folder:

    npm install
    npm run dev

Open the local URL printed in the terminal.

## Learning progress

Database design notes are in `database-design.md`.
SQL practice files are in `practice/`.

## AI assistance

ChatGPT has been used for explanations, planning, code examples,
debugging guidance, code review and documentation drafting.
This declaration will be updated as the project develops.
## Milestone 1 development setup

Prerequisites: Node and npm compatible with the installed Vite version, and Go 1.26 or later.
The backend provides health and database read endpoints. Practice writes remain local React state.

Terminal 1, from the repository root:

```sh
cd server
go run ./cmd/server
```

Terminal 2, from the repository root:

```sh
npm install
npm run dev
```

The API defaults to `127.0.0.1:8080`. Vite forwards `/api` requests to it during development.
Open `/api/health` on the frontend's printed URL, or run:

```sh
curl http://127.0.0.1:8080/api/health
```

Expected response: `{"status":"ok"}`. This confirms the HTTP server is running, not database readiness.
`HTTP_ADDR` can override the server listen address; update the Vite proxy target if changing its port.
Stop each process with Ctrl+C. The server shuts down gracefully.
The Vite proxy is development-only; production routing will be configured during deployment.

Checks from the repository root:

```sh
npm run build
npm run lint
cd server
go test ./...
go vet ./...
```

### Code map

- `src/types/forum.ts`: frontend record shapes.
- `server/internal/store/migrations/`: versioned schema and initial development records.
- `src/hooks/useForum.ts`: current local state and event handlers.
- `src/components/PostForm.tsx` and `CommentForm.tsx`: controlled forms.
- `src/App.tsx`: assembles the screen and passes state and callbacks.
- `server/cmd/server/main.go`: starts and stops the HTTP server.
- `server/internal/httpapi/router.go`: routes and health response.
- `server/internal/httpapi/auth.go`: account validation, password hashing and sessions.
- `src/components/AuthPanel.tsx`: registration, login and logout UI.

Milestones 1–3 implementation and documentation were generated with ChatGPT assistance,
including frontend extraction, backend scaffolding and endpoint tests. They should be
reviewed alongside the learning notes before being presented as understood work.

## Milestone 2 SQLite reads

Run the server from `server/` as above. On first startup it creates `data/forum.db`,
enables foreign keys and WAL, and applies embedded migrations in one transaction.
Migration names are recorded so restarting does not reseed or overwrite existing data.
Set `DATABASE_PATH` to use another database file. This is separate from `practice/forum-learning.db`.
The application database and its WAL files are ignored by Git.

The driver uses CGO and requires a C compiler (Xcode Command Line Tools on macOS).
Development sample accounts have disabled placeholder passwords and cannot authenticate.
Remove the demo migration from a fresh production setup or replace demo content deliberately
before deployment; never treat these placeholders as real password hashes.

Read endpoints:

- `GET /api/topics`
- `GET /api/posts` (optional positive integer `topicId` filter)
- `GET /api/comments` (optional positive integer `postId` filter)

List filters with no matching rows return `[]`; malformed filters return 400.
The frontend shows loading and retry states and cancels obsolete fetches.
All records are loaded initially for this small prototype; scoped fetching and search pagination
will replace this when the resource screens are completed.

See `docs/milestone-2.md` for persistence checks. This milestone does not expose unauthenticated
write endpoints. The React form controls are explicitly labelled local practice controls.

## Milestone 3: accounts

Registration, login and logout now persist accounts and sessions in SQLite. See [Milestone 3](docs/milestone-3.md) for setup, API behavior and browser checks. Forum writes remain local practice changes until the next milestone.
