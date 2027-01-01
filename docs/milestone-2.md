# Milestone 2 SQLite persistence

## Request flow

App calls useForum, whose effect loads data through src/api/forum.ts. Vite proxies
/api requests to Go. The handlers call store methods, which run parameterised SQL
and JOIN users to obtain author names. JSON returns to React and updates its state.
Database IDs and relationships now supply the saved data; React holds the displayed copy.

Migrations create users, topics, posts, comments and sessions. The session table is
preparation only: there are no authentication or persistent write endpoints yet.
The old frontend sampleData module is retained as a learning reference, but is no longer imported.

## Try it

1. Restart the Go server from server/ with `go run ./cmd/server`.
2. Refresh the frontend; Web Development should include a database-backed sample comment.
3. Check `/api/posts?topicId=2` and `/api/comments?postId=2` on the Vite URL.
4. Stop Go and refresh the page: expect an error and Retry button, not invented fallback data.
5. Start Go, then Retry: expect saved discussions again.
6. To demonstrate persistence, stop Go and run the following from server/ against this
   local development database only:

```sh
sqlite3 data/forum.db "UPDATE posts SET title='SQLite persistence works' WHERE id=2;"
go run ./cmd/server
```

Refresh: the changed title appears. Restart Go and refresh again: it remains.
To restore the example later, stop Go and run:

```sh
sqlite3 data/forum.db "UPDATE posts SET title='kedua' WHERE id=2;"
```

Local React edits are still temporary and are intentionally not a persistence test.
The sample comment is inserted once by migration 002; deleted records are not reseeded.

## Automated checks

Run `go test ./...` and `go vet ./...` from server/. Tests use temporary database files,
not your application data. They verify reopening preserves edits, migrations are not
reapplied, duplicate topic names and orphan comments fail, nonempty topics cannot be
deleted, post deletion cascades, filters return the right records and database failures
produce HTTP 500 without exposing the underlying database error.

CGO must be enabled and a C compiler available for the SQLite driver.

## Known limits

ASCII case-insensitive uniqueness uses SQLite NOCASE; broader Unicode name normalisation,
length limits, ownership checks and safe authenticated writes remain future work.
The UI loads a small complete dataset. Search and pagination are not implemented.
