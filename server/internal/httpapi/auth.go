package httpapi

import (
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/Suara-Langit2/wave-of-tech/server/internal/store"
	"github.com/mattn/go-sqlite3"
	"golang.org/x/crypto/bcrypt"
)

const sessionCookie = "wot_session"
const sessionLifetime = 7 * 24 * time.Hour

var usernamePattern = regexp.MustCompile(`^[A-Za-z0-9_]{3,32}$`)

type user struct {
	ID       int64  `json:"id"`
	Username string `json:"username"`
}
type credentials struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

func authJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}
func authError(w http.ResponseWriter, status int, message string) {
	authJSON(w, status, map[string]string{"error": message})
}
func tokenHash(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}
func cookie(token string, expires time.Time, age int) *http.Cookie {
	return &http.Cookie{Name: sessionCookie, Value: token, Path: "/", HttpOnly: true, Secure: os.Getenv("COOKIE_SECURE") == "true", SameSite: http.SameSiteLaxMode, Expires: expires, MaxAge: age}
}

func registerAuth(mux *http.ServeMux, db *store.Store) {
	// Bound concurrent expensive password operations. Deployment also needs rate limiting.
	slots := make(chan struct{}, 4)
	dummy, err := bcrypt.GenerateFromPassword([]byte("non-account-comparison-value"), bcrypt.DefaultCost)
	if err != nil {
		panic(err)
	}
	handler := func(register bool) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			select {
			case slots <- struct{}{}:
				defer func() { <-slots }()
			default:
				authError(w, 429, "Too many attempts. Please try again shortly.")
				return
			}
			var input credentials
			r.Body = http.MaxBytesReader(w, r.Body, 4096)
			decoder := json.NewDecoder(r.Body)
			decoder.DisallowUnknownFields()
			if decoder.Decode(&input) != nil || decoder.Decode(&struct{}{}) != io.EOF {
				authError(w, 400, "Enter a username and password.")
				return
			}
			input.Username = strings.TrimSpace(input.Username)
			if !usernamePattern.MatchString(input.Username) || len(input.Password) < 8 || len(input.Password) > 72 || strings.TrimSpace(input.Password) == "" {
				authError(w, 400, "Use a username of 3–32 letters, numbers or underscores and a password of 8–72 bytes.")
				return
			}
			var account user
			if register {
				hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
				if err != nil {
					authError(w, 500, "Unable to create account.")
					return
				}
				result, err := db.DB.ExecContext(r.Context(), "INSERT INTO users(username,password_hash) VALUES (?,?)", input.Username, string(hash))
				if err != nil {
					var sqliteErr sqlite3.Error
					if errors.As(err, &sqliteErr) && sqliteErr.ExtendedCode == sqlite3.ErrConstraintUnique {
						authError(w, 409, "That username is already taken.")
					} else {
						authError(w, 500, "Unable to create account.")
					}
					return
				}
				account.ID, _ = result.LastInsertId()
				account.Username = input.Username
			} else {
				var hash string
				err := db.DB.QueryRowContext(r.Context(), "SELECT id,username,password_hash FROM users WHERE username=?", input.Username).Scan(&account.ID, &account.Username, &hash)
				if err != nil && !errors.Is(err, sql.ErrNoRows) {
					authError(w, 500, "Unable to sign in.")
					return
				}
				if err != nil || strings.HasPrefix(hash, "!disabled") {
					hash = string(dummy)
				}
				match := bcrypt.CompareHashAndPassword([]byte(hash), []byte(input.Password))
				if err != nil || match != nil || hash == string(dummy) {
					authError(w, 401, "Incorrect username or password.")
					return
				}
			}
			tokenBytes := make([]byte, 32)
			if _, err := rand.Read(tokenBytes); err != nil {
				authError(w, 500, "Unable to start session. Please log in again.")
				return
			}
			token := hex.EncodeToString(tokenBytes)
			expires := time.Now().Add(sessionLifetime)
			tx, err := db.DB.BeginTx(r.Context(), nil)
			if err != nil {
				authError(w, 500, "Unable to start session. Please log in again.")
				return
			}
			defer tx.Rollback()
			_, err = tx.ExecContext(r.Context(), "DELETE FROM sessions WHERE expires_at<=?", time.Now().Unix())
			if err == nil {
				if old, e := r.Cookie(sessionCookie); e == nil {
					_, err = tx.ExecContext(r.Context(), "DELETE FROM sessions WHERE token_hash=?", tokenHash(old.Value))
				}
			}
			if err == nil {
				_, err = tx.ExecContext(r.Context(), "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,?)", tokenHash(token), account.ID, expires.Unix())
			}
			if err == nil {
				err = tx.Commit()
			}
			if err != nil {
				authError(w, 500, "Unable to start session. Please log in again.")
				return
			}
			http.SetCookie(w, cookie(token, expires, int(sessionLifetime.Seconds())))
			status := 200
			if register {
				status = 201
			}
			authJSON(w, status, account)
		}
	}
	mux.HandleFunc("POST /api/auth/register", handler(true))
	mux.HandleFunc("POST /api/auth/login", handler(false))
	mux.HandleFunc("GET /api/auth/me", func(w http.ResponseWriter, r *http.Request) {
		c, err := r.Cookie(sessionCookie)
		if err != nil {
			authError(w, 401, "Please sign in.")
			return
		}
		var account user
		err = db.DB.QueryRowContext(r.Context(), "SELECT u.id,u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?", tokenHash(c.Value), time.Now().Unix()).Scan(&account.ID, &account.Username)
		if errors.Is(err, sql.ErrNoRows) {
			http.SetCookie(w, cookie("", time.Unix(1, 0), -1))
			authError(w, 401, "Please sign in.")
			return
		}
		if err != nil {
			authError(w, 500, "Unable to check session.")
			return
		}
		authJSON(w, 200, account)
	})
	mux.HandleFunc("POST /api/auth/logout", func(w http.ResponseWriter, r *http.Request) {
		if c, err := r.Cookie(sessionCookie); err == nil {
			if _, err = db.DB.ExecContext(r.Context(), "DELETE FROM sessions WHERE token_hash=?", tokenHash(c.Value)); err != nil {
				authError(w, 500, "Unable to log out. Please retry.")
				return
			}
		}
		http.SetCookie(w, cookie("", time.Unix(1, 0), -1))
		authJSON(w, 200, map[string]bool{"ok": true})
	})
}

// JSON-only writes plus browser origin checks protect cookie-authenticated requests.
func protectWrites(next http.Handler) http.Handler {
	protection := http.NewCrossOriginProtection()
	return protection.Handler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/api/auth/") && r.Method == "POST" {
			media, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
			if err != nil || media != "application/json" {
				authError(w, 415, "Send application/json.")
				return
			}
		}
		next.ServeHTTP(w, r)
	}))
}
