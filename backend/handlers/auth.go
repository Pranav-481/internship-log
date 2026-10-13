package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strings"
	"time"

	"backend/models"

	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/bcrypt"
)

type AuthRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type AuthResponse struct {
	Token   string      `json:"token"`
	User    models.User `json:"user"`
	Message string      `json:"message,omitempty"`
}

func getJWTSecret() []byte {
	secret := os.Getenv("JWT_SECRET")

	if secret == "" {
		secret = "smartcart-development-secret-change-this"
	}

	return []byte(secret)
}

func generateToken(userID int64, email string, role string) (string, error) {
	claims := jwt.MapClaims{
		"user_id": userID,
		"email":   email,
		"role":    role,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
		"iat":     time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	return token.SignedString(getJWTSecret())
}

func Register(conn *pgx.Conn) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		if r.Method != http.MethodPost {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		var request AuthRequest

		if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		request.Name = strings.TrimSpace(request.Name)
		request.Email = strings.TrimSpace(strings.ToLower(request.Email))

		if request.Name == "" {
			http.Error(w, "Name is required", http.StatusBadRequest)
			return
		}

		if request.Email == "" {
			http.Error(w, "Email is required", http.StatusBadRequest)
			return
		}

		if request.Password == "" {
			http.Error(w, "Password is required", http.StatusBadRequest)
			return
		}

		if len(request.Password) < 6 {
			http.Error(w, "Password must be at least 6 characters", http.StatusBadRequest)
			return
		}

		var existingID int64

		err := conn.QueryRow(
			context.Background(),
			"SELECT id FROM users WHERE email = $1",
			request.Email,
		).Scan(&existingID)

		if err == nil {
			http.Error(w, "Email already registered", http.StatusConflict)
			return
		}

		hashedPassword, err := bcrypt.GenerateFromPassword(
			[]byte(request.Password),
			bcrypt.DefaultCost,
		)

		if err != nil {
			fmt.Println("REGISTER DATABASE ERROR:", err)
			http.Error(w, "Failed to create account", http.StatusInternalServerError)
			return
		}

		var user models.User

		err = conn.QueryRow(
			context.Background(),
			`INSERT INTO users (name, email, password, role)
			 VALUES ($1, $2, $3, 'customer')
			 RETURNING id, name, email, role, created_at`,
			request.Name,
			request.Email,
			string(hashedPassword),
		).Scan(
			&user.ID,
			&user.Name,
			&user.Email,
			&user.Role,
			&user.CreatedAt,
		)

		if err != nil {
			http.Error(w, "Failed to create account", http.StatusInternalServerError)
			return
		}

		token, err := generateToken(user.ID, user.Email, user.Role)

		if err != nil {
			http.Error(w, "Failed to generate authentication token", http.StatusInternalServerError)
			return
		}

		response := AuthResponse{
			Token:   token,
			User:    user,
			Message: "Account successfully registered",
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)

		json.NewEncoder(w).Encode(response)
	}
}

func Login(conn *pgx.Conn) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		if r.Method != http.MethodPost {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		var request LoginRequest

		if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		request.Email = strings.TrimSpace(strings.ToLower(request.Email))

		if request.Email == "" || request.Password == "" {
			http.Error(w, "Email and password are required", http.StatusBadRequest)
			return
		}

		var user models.User
		var hashedPassword string

		err := conn.QueryRow(
			context.Background(),
			`SELECT id, name, email, password, role, created_at
			 FROM users
			 WHERE email = $1`,
			request.Email,
		).Scan(
			&user.ID,
			&user.Name,
			&user.Email,
			&hashedPassword,
			&user.Role,
			&user.CreatedAt,
		)

		if err != nil {
			http.Error(w, "Invalid email or password", http.StatusUnauthorized)
			return
		}

		if err := bcrypt.CompareHashAndPassword(
			[]byte(hashedPassword),
			[]byte(request.Password),
		); err != nil {
			http.Error(w, "Invalid email or password", http.StatusUnauthorized)
			return
		}

		token, err := generateToken(user.ID, user.Email, user.Role)

		if err != nil {
			http.Error(w, "Failed to generate authentication token", http.StatusInternalServerError)
			return
		}

		response := AuthResponse{
			Token:   token,
			User:    user,
			Message: "Successfully signed in",
		}

		w.Header().Set("Content-Type", "application/json")

		json.NewEncoder(w).Encode(response)
	}
}

func GetCurrentUser(conn *pgx.Conn) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		authHeader := r.Header.Get("Authorization")

		if authHeader == "" {
			http.Error(w, "Authorization header required", http.StatusUnauthorized)
			return
		}

		parts := strings.SplitN(authHeader, " ", 2)

		if len(parts) != 2 || parts[0] != "Bearer" {
			http.Error(w, "Invalid authorization header", http.StatusUnauthorized)
			return
		}

		tokenString := parts[1]

		token, err := jwt.Parse(
			tokenString,
			func(token *jwt.Token) (interface{}, error) {

				if token.Method != jwt.SigningMethodHS256 {
					return nil, jwt.ErrTokenSignatureInvalid
				}

				return getJWTSecret(), nil
			},
		)

		if err != nil || !token.Valid {
			http.Error(w, "Invalid or expired token", http.StatusUnauthorized)
			return
		}

		claims, ok := token.Claims.(jwt.MapClaims)

		if !ok {
			http.Error(w, "Invalid token claims", http.StatusUnauthorized)
			return
		}

		userIDFloat, ok := claims["user_id"].(float64)

		if !ok {
			http.Error(w, "Invalid user information", http.StatusUnauthorized)
			return
		}

		userID := int64(userIDFloat)

		var user models.User

		err = conn.QueryRow(
			context.Background(),
			`SELECT id, name, email, role, created_at
			 FROM users
			 WHERE id = $1`,
			userID,
		).Scan(
			&user.ID,
			&user.Name,
			&user.Email,
			&user.Role,
			&user.CreatedAt,
		)

		if err != nil {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}

		w.Header().Set("Content-Type", "application/json")

		json.NewEncoder(w).Encode(user)
	}
}
