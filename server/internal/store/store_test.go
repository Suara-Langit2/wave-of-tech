package store

import (
	"context"
	"path/filepath"
	"testing"
)

func TestPersistenceAndConstraints(t *testing.T) {
	path := filepath.Join(t.TempDir(), "test.db")
	s, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = s.DB.Exec("UPDATE posts SET title=? WHERE id=2", "Persisted title"); err != nil {
		t.Fatal(err)
	}
	s.DB.Close()
	s, err = Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer s.DB.Close()
	posts, err := s.Posts(context.Background(), 2)
	if err != nil {
		t.Fatal(err)
	}
	if len(posts) != 1 || posts[0].Title != "Persisted title" {
		t.Fatalf("persistence or filter failed: %+v", posts)
	}
	var count int
	if err = s.DB.QueryRow("SELECT count(*) FROM schema_migrations").Scan(&count); err != nil || count != 2 {
		t.Fatalf("migrations: %d %v", count, err)
	}
	if _, err = s.DB.Exec("INSERT INTO comments(body,author_id,post_id) VALUES('orphan',1,999)"); err == nil {
		t.Fatal("orphan accepted")
	}
	if _, err = s.DB.Exec("DELETE FROM topics WHERE id=2"); err == nil {
		t.Fatal("nonempty topic deleted")
	}
	if _, err = s.DB.Exec("INSERT INTO topics(name,creator_id) VALUES('web development',1)"); err == nil {
		t.Fatal("duplicate accepted")
	}
	if _, err = s.DB.Exec("DELETE FROM posts WHERE id=2"); err != nil {
		t.Fatal(err)
	}
	comments, err := s.Comments(context.Background(), 2)
	if err != nil || len(comments) != 0 {
		t.Fatalf("cascade: %+v %v", comments, err)
	}
}
