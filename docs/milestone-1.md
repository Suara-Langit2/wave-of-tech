# Milestone 1 review

## What changed

The existing state and handlers moved into useForum, a custom React hook. This is a
function composed of React hooks, not a separate backend or shared global store.
App calls it once and passes its values and functions to the forms. Changing an input
still invokes its callback, updates state, and causes React to render again.

The unused optional comment title field was removed: its contents were never saved.
The rest of the prototype deliberately retains the practice edit-first/remove-last
controls. Real account ownership and per-record controls come in later milestones.

The first Go endpoint uses the standard library without third-party dependencies.
A request to /api/health on Vite is proxied to Go; the mux selects the handler,
which sets the JSON content type and writes {"status":"ok"}. It does not query SQLite.
Unknown paths return 404; POST to the read-only health path returns 405.

## Manual regression checklist

- Switch between topics and confirm the correct posts and counts.
- Create a post with title and body; confirm it appears and the form clears.
- Submit blank fields and confirm the existing error message.
- Edit the first post, save, then edit and cancel; verify count and saved content.
- Open a discussion, add a comment, switch discussions and verify isolation.
- Remove the last post and verify its comments and selection are cleared.
- Refresh: original example data returns (persistence is not implemented).
- With both servers running, open /api/health through Vite and verify JSON.

## Next milestone

Add database migrations and persistent read endpoints. Keep the practice SQL database
separate from application data. Authentication, CRUD writes and search follow later.
