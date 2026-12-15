package middleware

import (
	"context"
	"net/http"
	"os"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type contextKey string

const (
	UserIDKey   contextKey = "user_id"
	UserRoleKey contextKey = "user_role"
)

func AuthMiddleware(conn *pgxpool.Pool, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		authHeader := r.Header.Get("Authorization")
		parts := strings.SplitN(authHeader, " ", 2)

		if len(parts) != 2 || parts[0] != "Bearer" {
			http.Error(w, "Authorization token required", http.StatusUnauthorized)
			return
		}

		secret := os.Getenv("JWT_SECRET")
		if secret == "" {
			http.Error(w, "Server authentication configuration error", http.StatusInternalServerError)
			return
		}

		token, err := jwt.Parse(parts[1], func(token *jwt.Token) (interface{}, error) {
			if token.Method != jwt.SigningMethodHS256 {
				return nil, jwt.ErrTokenSignatureInvalid
			}

			return []byte(secret), nil
		})

		if err != nil || !token.Valid {
			http.Error(w, "Invalid or expired token", http.StatusUnauthorized)
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			http.Error(w, "Invalid token claims", http.StatusUnauthorized)
			return
		}

		userID, ok := claims["user_id"].(float64)
		if !ok || userID <= 0 {
			http.Error(w, "Invalid user ID", http.StatusUnauthorized)
			return
		}

		var currentRole string

		err = conn.QueryRow(
			r.Context(),
			"SELECT role FROM users WHERE id = $1",
			int64(userID),
		).Scan(&currentRole)

		if err != nil {
			if err == pgx.ErrNoRows {
				http.Error(w, "User account not found", http.StatusUnauthorized)
				return
			}

			http.Error(w, "Failed to verify user account", http.StatusInternalServerError)
			return
		}

		if currentRole != "owner" && currentRole != "admin" && currentRole != "customer" {
			http.Error(w, "Invalid account role", http.StatusForbidden)
			return
		}

		ctx := context.WithValue(r.Context(), UserIDKey, int64(userID))
		ctx = context.WithValue(ctx, UserRoleKey, currentRole)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func AdminMiddleware(conn *pgxpool.Pool, next http.Handler) http.Handler {
	return AuthMiddleware(conn, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		role, ok := r.Context().Value(UserRoleKey).(string)

		if !ok || (role != "admin" && role != "owner") {
			http.Error(w, "Admin access required", http.StatusForbidden)
			return
		}

		next.ServeHTTP(w, r)
	}))
}

func OwnerMiddleware(conn *pgxpool.Pool, next http.Handler) http.Handler {
	return AuthMiddleware(conn, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		role, ok := r.Context().Value(UserRoleKey).(string)

		if !ok || role != "owner" {
			http.Error(w, "Owner access required", http.StatusForbidden)
			return
		}

		next.ServeHTTP(w, r)
	}))
}
