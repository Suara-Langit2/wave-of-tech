package store

import (
	"context"
	"database/sql"
	"embed"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"sort"

	_ "github.com/mattn/go-sqlite3"
)

//go:embed migrations/*.sql
var migrations embed.FS

type Store struct{ DB *sql.DB }
type Topic struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}
type Post struct {
	ID      int    `json:"id"`
	Title   string `json:"title"`
	Body    string `json:"body"`
	Author  string `json:"author"`
	TopicID int    `json:"topicId"`
}
type Comment struct {
	ID     int    `json:"id"`
	Body   string `json:"body"`
	Author string `json:"author"`
	PostID int    `json:"postId"`
}

func Open(path string) (*Store, error) {
	abs, err := filepath.Abs(path)
	if err != nil {
		return nil, err
	}
	if err = os.MkdirAll(filepath.Dir(abs), 0700); err != nil {
		return nil, err
	}
	u := url.URL{Scheme: "file", Path: abs}
	db, err := sql.Open("sqlite3", u.String()+"?_foreign_keys=on&_busy_timeout=5000&_journal_mode=WAL")
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	s := &Store{DB: db}
	if err = db.Ping(); err == nil {
		err = s.migrate()
	}
	if err != nil {
		db.Close()
		return nil, err
	}
	return s, nil
}

func (s *Store) migrate() error {
	tx, err := s.DB.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err = tx.Exec(`CREATE TABLE IF NOT EXISTS schema_migrations(name TEXT PRIMARY KEY)`); err != nil {
		return err
	}
	names, err := migrations.ReadDir("migrations")
	if err != nil {
		return err
	}
	sort.Slice(names, func(i, j int) bool { return names[i].Name() < names[j].Name() })
	for _, entry := range names {
		name := entry.Name()
		var count int
		if err = tx.QueryRow("SELECT count(*) FROM schema_migrations WHERE name=?", name).Scan(&count); err != nil {
			return err
		}
		if count > 0 {
			continue
		}
		body, e := migrations.ReadFile("migrations/" + name)
		if e != nil {
			return e
		}
		if _, err = tx.Exec(string(body)); err != nil {
			return fmt.Errorf("migration %s: %w", name, err)
		}
		if _, err = tx.Exec("INSERT INTO schema_migrations(name) VALUES(?)", name); err != nil {
			return err
		}
	}
	return tx.Commit()
}
func (s *Store) Topics(ctx context.Context) ([]Topic, error) {
	rows, err := s.DB.QueryContext(ctx, "SELECT id,name FROM topics ORDER BY id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	result := []Topic{}
	for rows.Next() {
		var v Topic
		if err = rows.Scan(&v.ID, &v.Name); err != nil {
			return nil, err
		}
		result = append(result, v)
	}
	return result, rows.Err()
}
func (s *Store) Posts(ctx context.Context, topicID int) ([]Post, error) {
	rows, err := s.DB.QueryContext(ctx, `SELECT p.id,p.title,p.body,u.username,p.topic_id FROM posts p JOIN users u ON u.id=p.author_id WHERE (?=0 OR p.topic_id=?) ORDER BY p.id`, topicID, topicID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	result := []Post{}
	for rows.Next() {
		var v Post
		if err = rows.Scan(&v.ID, &v.Title, &v.Body, &v.Author, &v.TopicID); err != nil {
			return nil, err
		}
		result = append(result, v)
	}
	return result, rows.Err()
}
func (s *Store) Comments(ctx context.Context, postID int) ([]Comment, error) {
	rows, err := s.DB.QueryContext(ctx, `SELECT c.id,c.body,u.username,c.post_id FROM comments c JOIN users u ON u.id=c.author_id WHERE (?=0 OR c.post_id=?) ORDER BY c.id`, postID, postID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	result := []Comment{}
	for rows.Next() {
		var v Comment
		if err = rows.Scan(&v.ID, &v.Body, &v.Author, &v.PostID); err != nil {
			return nil, err
		}
		result = append(result, v)
	}
	return result, rows.Err()
}
