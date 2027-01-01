package httpapi

import (
	"encoding/json"
	"github.com/Suara-Langit2/wave-of-tech/server/internal/store"
	"log"
	"net/http"
	"strconv"
)

// NewHandler constructs the HTTP routes without starting a network listener.
func NewHandler(db *store.Store) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		json.NewEncoder(w).Encode(struct {
			Status string `json:"status"`
		}{Status: "ok"})
	})
	if db != nil {
		registerAuth(mux, db)
		mux.HandleFunc("GET /api/topics", func(w http.ResponseWriter, r *http.Request) {
			result, err := db.Topics(r.Context())
			respond(w, result, err)
		})
		mux.HandleFunc("GET /api/posts", func(w http.ResponseWriter, r *http.Request) {
			id, ok := filterID(w, r, "topicId")
			if !ok {
				return
			}
			result, err := db.Posts(r.Context(), id)
			respond(w, result, err)
		})
		mux.HandleFunc("GET /api/comments", func(w http.ResponseWriter, r *http.Request) {
			id, ok := filterID(w, r, "postId")
			if !ok {
				return
			}
			result, err := db.Comments(r.Context(), id)
			respond(w, result, err)
		})
	}
	return protectWrites(mux)
}

func filterID(w http.ResponseWriter, r *http.Request, key string) (int, bool) {
	raw, exists := r.URL.Query()[key]
	if !exists {
		return 0, true
	}
	if len(raw) != 1 {
		http.Error(w, "Invalid filter", 400)
		return 0, false
	}
	id, err := strconv.Atoi(raw[0])
	if err != nil || id <= 0 {
		http.Error(w, "Invalid filter", 400)
		return 0, false
	}
	return id, true
}
func respond(w http.ResponseWriter, value any, err error) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	if err != nil {
		log.Printf("database read: %v", err)
		w.WriteHeader(500)
		json.NewEncoder(w).Encode(map[string]string{"error": "Unable to load data"})
		return
	}
	json.NewEncoder(w).Encode(value)
}
