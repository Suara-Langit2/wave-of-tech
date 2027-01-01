# Wave of Tech

A discussion forum for technology enthusiasts, developed for the CVWO AY26/27 assignment.

## Project status

The current frontend prototype supports:
- Browsing posts by topic
- Opening individual discussions
- Creating, editing and removing posts locally
- Adding comments to individual posts

Forum data currently lives in React state and resets on refresh.
Go backend integration, database persistence and authentication are planned.

## Technology

- Frontend: React, TypeScript and Vite
- Planned backend: Go
- Planned database: SQLite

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

Prerequisites: Node and npm compatible with the installed Vite version, and Go 1.22 or later.
The backend currently provides a health endpoint only. Forum data remains local React state.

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
- `src/data/sampleData.ts`: temporary example topics and posts.
- `src/hooks/useForum.ts`: current local state and event handlers.
- `src/components/PostForm.tsx` and `CommentForm.tsx`: controlled forms.
- `src/App.tsx`: assembles the screen and passes state and callbacks.
- `server/cmd/server/main.go`: starts and stops the HTTP server.
- `server/internal/httpapi/router.go`: routes and health response.

Milestone 1 implementation and documentation were generated with ChatGPT assistance,
including frontend extraction, backend scaffolding and endpoint tests. They should be
reviewed alongside the learning notes before being presented as understood work.
