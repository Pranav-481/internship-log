package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"strconv"
	"strings"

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
			`SELECT 
				c.id,
				c.name,
				c.description,
				COUNT(p.id) AS item_count
			FROM categories c
			LEFT JOIN products p ON p.category_id = c.id
			GROUP BY c.id, c.name, c.description
			ORDER BY c.id`,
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
			var itemCount int64

			err := rows.Scan(&id, &name, &description, &itemCount)
			if err != nil {
				http.Error(w, "Failed to read categories", http.StatusInternalServerError)
				return
			}

			categories = append(categories, map[string]interface{}{
				"id":          id,
				"name":        name,
				"description": description,
				"itemCount":   itemCount,
			})
		}

		if err := rows.Err(); err != nil {
			http.Error(w, "Failed to read categories", http.StatusInternalServerError)
			return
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
func DeleteCategory(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		idStr := strings.TrimPrefix(r.URL.Path, "/api/categories/")

		id, err := strconv.ParseInt(idStr, 10, 64)
		if err != nil || id <= 0 {
			http.Error(w, "Invalid category ID", http.StatusBadRequest)
			return
		}

		result, err := conn.Exec(
			context.Background(),
			"DELETE FROM categories WHERE id = $1",
			id,
		)

		if err != nil {
			fmt.Println("DELETE CATEGORY DATABASE ERROR:", err)
			http.Error(w, "Failed to delete category. It may contain products.", http.StatusConflict)
			return
		}

		if result.RowsAffected() == 0 {
			http.Error(w, "Category not found", http.StatusNotFound)
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
