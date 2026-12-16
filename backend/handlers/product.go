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
	Image       *string `json:"image"`
}

func GetProducts(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		category := strings.TrimSpace(r.URL.Query().Get("category"))
		search := strings.TrimSpace(r.URL.Query().Get("search"))
		sort := strings.TrimSpace(r.URL.Query().Get("sort"))

		minPriceText := strings.TrimSpace(r.URL.Query().Get("minPrice"))
		maxPriceText := strings.TrimSpace(r.URL.Query().Get("maxPrice"))

		if strings.EqualFold(category, "all") {
			category = ""
		}

		var minPrice interface{}
		var maxPrice interface{}

		if minPriceText != "" {
			value, err := strconv.ParseFloat(minPriceText, 64)
			if err != nil || value < 0 {
				http.Error(w, "Invalid minimum price", http.StatusBadRequest)
				return
			}
			minPrice = value
		}

		if maxPriceText != "" {
			value, err := strconv.ParseFloat(maxPriceText, 64)
			if err != nil || value < 0 {
				http.Error(w, "Invalid maximum price", http.StatusBadRequest)
				return
			}
			maxPrice = value
		}

		if minPrice != nil && maxPrice != nil {
			if minPrice.(float64) > maxPrice.(float64) {
				http.Error(w, "Minimum price cannot exceed maximum price", http.StatusBadRequest)
				return
			}
		}

		query := `
			SELECT
				p.id,
				p.name,
				p.description,
				p.price,
				p.stock,
				p.category_id,
				p.image,
				c.name AS category,
				p.created_at
			FROM products p
			LEFT JOIN categories c ON p.category_id = c.id
			WHERE
				($1 = '' OR c.name ILIKE $1 OR c.id::text = $1)
				AND
				($2 = '' OR
				 p.name ILIKE '%' || $2 || '%' OR
				 p.description ILIKE '%' || $2 || '%' OR
				 c.name ILIKE '%' || $2 || '%')
				AND
				($3::double precision IS NULL OR p.price >= $3)
				AND
				($4::double precision IS NULL OR p.price <= $4)
		`

		orderBy := "p.id ASC"

		switch sort {
		case "price_asc":
			orderBy = "p.price ASC"
		case "price_desc":
			orderBy = "p.price DESC"
		case "name":
			orderBy = "p.name ASC"
		case "newest":
			orderBy = "p.created_at DESC"
		}

		query += " ORDER BY " + orderBy

		rows, err := conn.Query(
			context.Background(),
			query,
			category,
			search,
			minPrice,
			maxPrice,
		)

		if err != nil {
			http.Error(w, "Failed to fetch products", http.StatusInternalServerError)
			return
		}

		defer rows.Close()

		products := make([]map[string]interface{}, 0)

		for rows.Next() {
			var (
				id           int64
				name         string
				description  *string
				price        float64
				stock        int
				categoryID   *int64
				image        *string
				categoryName *string
				createdAt    interface{}
			)

			err := rows.Scan(
				&id,
				&name,
				&description,
				&price,
				&stock,
				&categoryID,
				&image,
				&categoryName,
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
				"image":       image,
				"category":    categoryName,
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

		if err != nil || productID <= 0 {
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
			image       *string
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
				p.image,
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
			&image,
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
			"image":       image,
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
				(name, description, price, stock, category_id, image)
			 VALUES ($1, $2, $3, $4, $5, $6)
			 RETURNING id`,
			product.Name,
			product.Description,
			product.Price,
			product.Stock,
			product.CategoryID,
			product.Image,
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
			"image":       product.Image,
			"category":    category,
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)

		json.NewEncoder(w).Encode(response)
	}
}

func UpdateProduct(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		idText := strings.TrimPrefix(r.URL.Path, "/api/products/")

		productID, err := strconv.ParseInt(idText, 10, 64)

		if err != nil || productID <= 0 {
			http.Error(w, "Invalid product ID", http.StatusBadRequest)
			return
		}

		var product ProductRequest

		err = json.NewDecoder(r.Body).Decode(&product)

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

		var (
			updatedID    int64
			updatedImage *string
		)

		err = conn.QueryRow(
			context.Background(),
			`UPDATE products
			 SET name = $1,
			     description = $2,
			     price = $3,
			     stock = $4,
			     category_id = $5,
			     image = COALESCE($6, image)
			 WHERE id = $7
			 RETURNING id, image`,
			product.Name,
			product.Description,
			product.Price,
			product.Stock,
			product.CategoryID,
			product.Image,
			productID,
		).Scan(&updatedID, &updatedImage)

		if err != nil {
			if err == pgx.ErrNoRows {
				http.Error(w, "Product not found", http.StatusNotFound)
				return
			}

			http.Error(w, "Failed to update product", http.StatusInternalServerError)
			return
		}

		response := map[string]interface{}{
			"id":          updatedID,
			"name":        product.Name,
			"description": product.Description,
			"price":       product.Price,
			"stock":       product.Stock,
			"category_id": product.CategoryID,
			"image":       updatedImage,
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(response)
	}
}

func DeleteProduct(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		idText := strings.TrimPrefix(r.URL.Path, "/api/products/")

		id, err := strconv.ParseInt(idText, 10, 64)

		if err != nil || id <= 0 {
			http.Error(w, "Invalid product ID", http.StatusBadRequest)
			return
		}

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
