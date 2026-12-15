package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"backend/middleware"
	"backend/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

type OwnerCreateUserRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
	Role     string `json:"role"`
}

type UpdateUserRoleRequest struct {
	UserID int64  `json:"user_id"`
	Role   string `json:"role"`
}

func GetUsers(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		rows, err := conn.Query(
			r.Context(),
			`SELECT id, name, email, role, created_at
			 FROM users
			 ORDER BY id`,
		)

		if err != nil {
			http.Error(w, "Failed to fetch users", http.StatusInternalServerError)
			return
		}

		defer rows.Close()

		users := make([]models.User, 0)

		for rows.Next() {
			var user models.User

			if err := rows.Scan(
				&user.ID,
				&user.Name,
				&user.Email,
				&user.Role,
				&user.CreatedAt,
			); err != nil {
				http.Error(w, "Failed to read user data", http.StatusInternalServerError)
				return
			}

			users = append(users, user)
		}

		if err := rows.Err(); err != nil {
			http.Error(w, "Failed to read users", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(users)
	}
}

func CreateUser(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		var request OwnerCreateUserRequest

		if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		request.Name = strings.TrimSpace(request.Name)
		request.Email = strings.ToLower(strings.TrimSpace(request.Email))

		if request.Name == "" || request.Email == "" || request.Password == "" {
			http.Error(w, "Name, email and password are required", http.StatusBadRequest)
			return
		}

		if len(request.Password) < 6 {
			http.Error(w, "Password must be at least 6 characters", http.StatusBadRequest)
			return
		}

		hashedPassword, err := bcrypt.GenerateFromPassword(
			[]byte(request.Password),
			bcrypt.DefaultCost,
		)

		if err != nil {
			http.Error(w, "Failed to secure password", http.StatusInternalServerError)
			return
		}

		var user models.User

		err = conn.QueryRow(
			r.Context(),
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
			http.Error(w, "Failed to create customer. Check whether the email already exists.", http.StatusConflict)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(user)
	}
}

func OwnerCreateUser(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		var request OwnerCreateUserRequest

		if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		request.Name = strings.TrimSpace(request.Name)
		request.Email = strings.ToLower(strings.TrimSpace(request.Email))
		request.Role = strings.TrimSpace(request.Role)

		if request.Name == "" || request.Email == "" || request.Password == "" {
			http.Error(w, "Name, email and password are required", http.StatusBadRequest)
			return
		}

		if request.Role != "admin" && request.Role != "customer" {
			http.Error(w, "Only admin and customer accounts can be created", http.StatusBadRequest)
			return
		}

		if len(request.Password) < 6 {
			http.Error(w, "Password must be at least 6 characters", http.StatusBadRequest)
			return
		}

		hashedPassword, err := bcrypt.GenerateFromPassword(
			[]byte(request.Password),
			bcrypt.DefaultCost,
		)

		if err != nil {
			http.Error(w, "Failed to secure password", http.StatusInternalServerError)
			return
		}

		var user models.User

		err = conn.QueryRow(
			r.Context(),
			`INSERT INTO users (name, email, password, role)
			 VALUES ($1, $2, $3, $4)
			 RETURNING id, name, email, role, created_at`,
			request.Name,
			request.Email,
			string(hashedPassword),
			request.Role,
		).Scan(
			&user.ID,
			&user.Name,
			&user.Email,
			&user.Role,
			&user.CreatedAt,
		)

		if err != nil {
			http.Error(w, "Failed to create account. Check whether the email already exists.", http.StatusConflict)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(user)
	}
}

func OwnerUpdateUserRole(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		ownerID, ok := r.Context().Value(middleware.UserIDKey).(int64)

		if !ok {
			http.Error(w, "Invalid owner information", http.StatusUnauthorized)
			return
		}

		var request UpdateUserRoleRequest

		if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		if request.UserID <= 0 {
			http.Error(w, "Valid user ID is required", http.StatusBadRequest)
			return
		}

		if request.Role != "admin" && request.Role != "customer" {
			http.Error(w, "Only admin and customer roles are allowed", http.StatusBadRequest)
			return
		}

		if request.UserID == ownerID {
			http.Error(w, "You cannot change your own Owner role", http.StatusForbidden)
			return
		}

		var currentRole string

		err := conn.QueryRow(
			r.Context(),
			"SELECT role FROM users WHERE id = $1",
			request.UserID,
		).Scan(&currentRole)

		if err != nil {
			if err == pgx.ErrNoRows {
				http.Error(w, "User not found", http.StatusNotFound)
				return
			}

			http.Error(w, "Failed to find user", http.StatusInternalServerError)
			return
		}

		if currentRole == "owner" {
			http.Error(w, "The Owner account cannot be modified", http.StatusForbidden)
			return
		}

		_, err = conn.Exec(
			r.Context(),
			"UPDATE users SET role = $1 WHERE id = $2",
			request.Role,
			request.UserID,
		)

		if err != nil {
			http.Error(w, "Failed to update user role", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{
			"message": "User role updated successfully",
		})
	}
}

func OwnerDeleteUser(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		ownerID, ok := r.Context().Value(middleware.UserIDKey).(int64)

		if !ok {
			http.Error(w, "Invalid owner information", http.StatusUnauthorized)
			return
		}

		var request struct {
			UserID int64 `json:"user_id"`
		}

		if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		if request.UserID <= 0 {
			http.Error(w, "Valid user ID is required", http.StatusBadRequest)
			return
		}

		if request.UserID == ownerID {
			http.Error(w, "You cannot delete your own Owner account", http.StatusForbidden)
			return
		}

		var role string

		err := conn.QueryRow(
			r.Context(),
			"SELECT role FROM users WHERE id = $1",
			request.UserID,
		).Scan(&role)

		if err != nil {
			if err == pgx.ErrNoRows {
				http.Error(w, "User not found", http.StatusNotFound)
				return
			}

			http.Error(w, "Failed to find user", http.StatusInternalServerError)
			return
		}

		if role == "owner" {
			http.Error(w, "The Owner account cannot be deleted", http.StatusForbidden)
			return
		}

		_, err = conn.Exec(
			r.Context(),
			"DELETE FROM users WHERE id = $1",
			request.UserID,
		)

		if err != nil {
			http.Error(w, "Failed to delete user. Check whether the user has related orders.", http.StatusConflict)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{
			"message": "User deleted successfully",
		})
	}
}
