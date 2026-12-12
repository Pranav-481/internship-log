package handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type ProductRequest struct {
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Stock       int     `json:"stock"`
	CategoryID  int64   `json:"category_id"`
}

func GetProducts(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		search := strings.TrimSpace(r.URL.Query().Get("search"))

		query := `
			SELECT
				p.id,
				p.name,
				p.description,
				p.price,
				p.stock,
				p.category_id,
				c.name AS category,
				p.created_at
			FROM products p
			LEFT JOIN categories c ON p.category_id = c.id
		`

		var rows pgx.Rows
		var err error

		if search != "" {
			query += `
				WHERE p.name ILIKE $1
				   OR p.description ILIKE $1
				   OR c.name ILIKE $1
				ORDER BY p.id
			`

			rows, err = conn.Query(
				context.Background(),
				query,
				"%"+search+"%",
			)
		} else {
			query += `
				ORDER BY p.id
			`

			rows, err = conn.Query(
				context.Background(),
				query,
			)
		}

		if err != nil {
			http.Error(w, "Failed to fetch products", http.StatusInternalServerError)
			return
		}

		defer rows.Close()

		products := make([]map[string]interface{}, 0)

		for rows.Next() {
			var (
				id          int64
				name        string
				description *string
				price       float64
				stock       int
				categoryID  *int64
				category    *string
				createdAt   interface{}
			)

			err := rows.Scan(
				&id,
				&name,
				&description,
				&price,
				&stock,
				&categoryID,
				&category,
				&createdAt,
			)

			if err != nil {
				http.Error(w, "Failed to read products", http.StatusInternalServerError)
				return
			}

			products = append(products, map[string]interface{}{
				"id":          id,
				"name":        name,
				"description": description,
				"price":       price,
				"stock":       stock,
				"category_id": categoryID,
				"category":    category,
				"created_at":  createdAt,
			})
		}

		if err := rows.Err(); err != nil {
			http.Error(w, "Failed to read products", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(products)
	}
}

func GetProductByID(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		idText := strings.TrimPrefix(r.URL.Path, "/api/products/")

		productID, err := strconv.ParseInt(idText, 10, 64)

		if err != nil {
			http.Error(w, "Invalid product ID", http.StatusBadRequest)
			return
		}

		var (
			id          int64
			name        string
			description *string
			price       float64
			stock       int
			categoryID  *int64
			category    *string
			createdAt   interface{}
		)

		err = conn.QueryRow(
			context.Background(),
			`SELECT
				p.id,
				p.name,
				p.description,
				p.price,
				p.stock,
				p.category_id,
				c.name AS category,
				p.created_at
			 FROM products p
			 LEFT JOIN categories c ON p.category_id = c.id
			 WHERE p.id = $1`,
			productID,
		).Scan(
			&id,
			&name,
			&description,
			&price,
			&stock,
			&categoryID,
			&category,
			&createdAt,
		)

		if err != nil {
			if err == pgx.ErrNoRows {
				http.Error(w, "Product not found", http.StatusNotFound)
				return
			}

			http.Error(w, "Failed to fetch product", http.StatusInternalServerError)
			return
		}

		product := map[string]interface{}{
			"id":          id,
			"name":        name,
			"description": description,
			"price":       price,
			"stock":       stock,
			"category_id": categoryID,
			"category":    category,
			"created_at":  createdAt,
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(product)
	}
}

func CreateProduct(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var product ProductRequest

		err := json.NewDecoder(r.Body).Decode(&product)

		if err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		product.Name = strings.TrimSpace(product.Name)
		product.Description = strings.TrimSpace(product.Description)

		if product.Name == "" {
			http.Error(w, "Product name is required", http.StatusBadRequest)
			return
		}

		if product.Price < 0 {
			http.Error(w, "Price cannot be negative", http.StatusBadRequest)
			return
		}

		if product.Stock < 0 {
			http.Error(w, "Stock cannot be negative", http.StatusBadRequest)
			return
		}

		if product.CategoryID <= 0 {
			http.Error(w, "Valid category is required", http.StatusBadRequest)
			return
		}

		var categoryExists bool

		err = conn.QueryRow(
			context.Background(),
			"SELECT EXISTS(SELECT 1 FROM categories WHERE id = $1)",
			product.CategoryID,
		).Scan(&categoryExists)

		if err != nil {
			http.Error(w, "Failed to validate category", http.StatusInternalServerError)
			return
		}

		if !categoryExists {
			http.Error(w, "Category not found", http.StatusBadRequest)
			return
		}

		var (
			id       int64
			category string
		)

		err = conn.QueryRow(
			context.Background(),
			`INSERT INTO products
				(name, description, price, stock, category_id)
			 VALUES ($1, $2, $3, $4, $5)
			 RETURNING id`,
			product.Name,
			product.Description,
			product.Price,
			product.Stock,
			product.CategoryID,
		).Scan(&id)

		if err != nil {
			http.Error(w, "Failed to create product", http.StatusInternalServerError)
			return
		}

		err = conn.QueryRow(
			context.Background(),
			"SELECT name FROM categories WHERE id = $1",
			product.CategoryID,
		).Scan(&category)

		if err != nil {
			http.Error(w, "Product created but category could not be loaded", http.StatusInternalServerError)
			return
		}

		response := map[string]interface{}{
			"id":          id,
			"name":        product.Name,
			"description": product.Description,
			"price":       product.Price,
			"stock":       product.Stock,
			"category_id": product.CategoryID,
			"category":    category,
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)

		json.NewEncoder(w).Encode(response)
	}
}
func UpdateProduct(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := r.URL.Path[len("/api/products/"):]

		var product ProductRequest

		err := json.NewDecoder(r.Body).Decode(&product)
		if err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		if product.Name == "" {
			http.Error(w, "Product name is required", http.StatusBadRequest)
			return
		}

		if product.Price < 0 {
			http.Error(w, "Price cannot be negative", http.StatusBadRequest)
			return
		}

		if product.Stock < 0 {
			http.Error(w, "Stock cannot be negative", http.StatusBadRequest)
			return
		}

		var productID int64

		err = conn.QueryRow(
			context.Background(),
			`UPDATE products
			 SET name = $1,
			     description = $2,
			     price = $3,
			     stock = $4,
			     category_id = $5
			 WHERE id = $6
			 RETURNING id`,
			product.Name,
			product.Description,
			product.Price,
			product.Stock,
			product.CategoryID,
			id,
		).Scan(&productID)

		if err != nil {
			http.Error(w, "Product not found", http.StatusNotFound)
			return
		}

		response := map[string]interface{}{
			"id":          productID,
			"name":        product.Name,
			"description": product.Description,
			"price":       product.Price,
			"stock":       product.Stock,
			"category_id": product.CategoryID,
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(response)
	}
}

func DeleteProduct(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := r.URL.Path[len("/api/products/"):]

		result, err := conn.Exec(
			context.Background(),
			"DELETE FROM products WHERE id = $1",
			id,
		)

		if err != nil {
			http.Error(w, "Failed to delete product", http.StatusInternalServerError)
			return
		}

		if result.RowsAffected() == 0 {
			http.Error(w, "Product not found", http.StatusNotFound)
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

func ProductByID(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			GetProductByID(conn)(w, r)

		case http.MethodPut:
			UpdateProduct(conn)(w, r)

		case http.MethodDelete:
			DeleteProduct(conn)(w, r)

		default:
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	}
}
