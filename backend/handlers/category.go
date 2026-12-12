package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/jackc/pgx/v5/pgxpool"
)

type CategoryRequest struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

func GetCategories(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		rows, err := conn.Query(
			context.Background(),
			"SELECT id, name, description FROM categories ORDER BY id",
		)

		if err != nil {
			fmt.Println("GET CATEGORIES DATABASE ERROR:", err)
			http.Error(w, "Failed to fetch categories", http.StatusInternalServerError)
			return
		}

		defer rows.Close()

		categories := make([]map[string]interface{}, 0)

		for rows.Next() {
			var id int64
			var name string
			var description *string

			err := rows.Scan(&id, &name, &description)
			if err != nil {
				http.Error(w, "Failed to read categories", http.StatusInternalServerError)
				return
			}

			categories = append(categories, map[string]interface{}{
				"id":          id,
				"name":        name,
				"description": description,
			})
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(categories)
	}
}

func CreateCategory(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var category CategoryRequest

		err := json.NewDecoder(r.Body).Decode(&category)

		if err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		if category.Name == "" {
			http.Error(w, "Category name is required", http.StatusBadRequest)
			return
		}

		var id int64

		err = conn.QueryRow(
			context.Background(),
			`INSERT INTO categories (name, description)
			 VALUES ($1, $2)
			 RETURNING id`,
			category.Name,
			category.Description,
		).Scan(&id)

		if err != nil {
			http.Error(w, "Failed to create category", http.StatusInternalServerError)
			return
		}

		response := map[string]interface{}{
			"id":          id,
			"name":        category.Name,
			"description": category.Description,
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(response)
	}
}
