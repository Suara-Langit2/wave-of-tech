package httpapi

import (
	"encoding/json"
	"github.com/Suara-Langit2/wave-of-tech/server/internal/store"
	"net/http/httptest"
	"path/filepath"
	"testing"
)

func TestReads(t *testing.T) {
	db, err := store.Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.DB.Close()
	h := NewHandler(db)
	for _, tc := range []struct {
		path          string
		status, count int
	}{
		{"/api/topics", 200, 3}, {"/api/posts?topicId=2", 200, 1},
		{"/api/comments?postId=2", 200, 1}, {"/api/posts?topicId=999", 200, 0},
		{"/api/posts?topicId=bad", 400, 0}, {"/api/comments?postId=-1", 400, 0},
	} {
		t.Run(tc.path, func(t *testing.T) {
			rr := httptest.NewRecorder()
			h.ServeHTTP(rr, httptest.NewRequest("GET", tc.path, nil))
			if rr.Code != tc.status {
				t.Fatalf("status %d", rr.Code)
			}
			if tc.status == 200 {
				var rows []json.RawMessage
				if err := json.Unmarshal(rr.Body.Bytes(), &rows); err != nil {
					t.Fatal(err)
				}
				if rows == nil || len(rows) != tc.count {
					t.Fatalf("rows: %s", rr.Body.String())
				}
			}
		})
	}
	db.DB.Close()
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, httptest.NewRequest("GET", "/api/posts", nil))
	if rr.Code != 500 {
		t.Fatalf("closed database returned %d", rr.Code)
	}
}
