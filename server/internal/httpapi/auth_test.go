package httpapi

import (
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/Suara-Langit2/wave-of-tech/server/internal/store"
	"golang.org/x/crypto/bcrypt"
)

func TestAuthentication(t *testing.T) {
	path := filepath.Join(t.TempDir(), "auth.db")
	db, err := store.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { db.DB.Close() }()
	h := NewHandler(db)
	request := func(method, path, body string, c *http.Cookie, status int) *httptest.ResponseRecorder {
		t.Helper()
		r := httptest.NewRequest(method, path, strings.NewReader(body))
		r.Header.Set("Content-Type", "application/json")
		if c != nil {
			r.AddCookie(c)
		}
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, r)
		if rr.Code != status {
			t.Fatalf("%s %s: got %d want %d: %s", method, path, rr.Code, status, rr.Body)
		}
		return rr
	}
	request("GET", "/api/auth/me", "", nil, 401)
	request("POST", "/api/auth/register", `{"username":"alice","password":"        "}`, nil, 400)
	request("POST", "/api/auth/register", `{"username":"alice","password":"password123","extra":true}`, nil, 400)
	registered := request("POST", "/api/auth/register", `{"username":"alice","password":"password123"}`, nil, 201)
	c := registered.Result().Cookies()[0]
	if !c.HttpOnly || c.SameSite != http.SameSiteLaxMode || c.MaxAge <= 0 {
		t.Fatal("unsafe cookie attributes")
	}
	var hash, storedToken string
	if err := db.DB.QueryRow("SELECT password_hash FROM users WHERE username='alice'").Scan(&hash); err != nil {
		t.Fatal(err)
	}
	if bcrypt.CompareHashAndPassword([]byte(hash), []byte("password123")) != nil || hash == "password123" {
		t.Fatal("password not hashed")
	}
	if err := db.DB.QueryRow("SELECT token_hash FROM sessions").Scan(&storedToken); err != nil {
		t.Fatal(err)
	}
	if storedToken == c.Value || storedToken != tokenHash(c.Value) {
		t.Fatal("session token not hashed")
	}
	request("POST", "/api/auth/register", `{"username":"ALICE","password":"password123"}`, nil, 409)
	request("POST", "/api/auth/login", `{"username":"alice","password":"wrongpass"}`, nil, 401)
	request("POST", "/api/auth/login", `{"username":"missing","password":"wrongpass"}`, nil, 401)
	request("POST", "/api/auth/login", `{"username":"Suara","password":"practice-placeholder-not-a-real-hash"}`, nil, 401)
	request("GET", "/api/auth/me", "", c, 200)
	// Closing and reopening the database simulates a server restart.
	db.DB.Close()
	db, err = store.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	h = NewHandler(db)
	request("GET", "/api/auth/me", "", c, 200)
	logged := request("POST", "/api/auth/login", `{"username":"ALICE","password":"password123"}`, c, 200)
	newer := logged.Result().Cookies()[0]
	if newer.Value == c.Value {
		t.Fatal("session not rotated")
	}
	request("GET", "/api/auth/me", "", c, 401)
	request("GET", "/api/auth/me", "", newer, 200)
	logout := request("POST", "/api/auth/logout", `{}`, newer, 200)
	if logout.Result().Cookies()[0].MaxAge != -1 {
		t.Fatal("cookie not cleared")
	}
	request("GET", "/api/auth/me", "", newer, 401)
	request("POST", "/api/auth/logout", `{}`, nil, 200)
	logged = request("POST", "/api/auth/login", `{"username":"alice","password":"password123"}`, nil, 200)
	c = logged.Result().Cookies()[0]
	if _, err := db.DB.Exec("UPDATE sessions SET expires_at=?", time.Now().Unix()-1); err != nil {
		t.Fatal(err)
	}
	request("GET", "/api/auth/me", "", c, 401)
	var count int
	db.DB.QueryRow("SELECT count(*) FROM users WHERE username='alice'").Scan(&count)
	if count != 1 {
		t.Fatal("logout removed account")
	}
}

func TestAuthRequestProtection(t *testing.T) {
	db, err := store.Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.DB.Close()
	h := NewHandler(db)
	for _, tc := range []struct {
		origin, media string
		status        int
	}{
		{"https://evil.example", "application/json", 403},
		{"http://example.com", "text/plain", 415},
		{"http://example.com", "application/json", 200},
	} {
		r := httptest.NewRequest("POST", "http://example.com/api/auth/logout", strings.NewReader(`{}`))
		r.Header.Set("Origin", tc.origin)
		r.Header.Set("Content-Type", tc.media)
		rr := httptest.NewRecorder()
		h.ServeHTTP(rr, r)
		if rr.Code != tc.status {
			t.Fatalf("got %d want %d", rr.Code, tc.status)
		}
	}
	t.Setenv("COOKIE_SECURE", "true")
	if !cookie("token", time.Now(), 1).Secure {
		t.Fatal("production cookie must be secure")
	}
}
