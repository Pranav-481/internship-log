package routes

import (
	"net/http"

	"backend/handlers"

	"github.com/jackc/pgx/v5"
)

func SetupRoutes(conn *pgx.Conn) {
	http.HandleFunc("/api/users", handlers.GetUsers(conn))
	http.HandleFunc("/api/users/create", handlers.CreateUser(conn))

	http.HandleFunc("/api/auth/register", handlers.Register(conn))
	http.HandleFunc("/api/auth/login", handlers.Login(conn))
	http.HandleFunc("/api/auth/me", handlers.GetCurrentUser(conn))

	http.HandleFunc("/api/categories", handlers.GetCategories(conn))
	http.HandleFunc("/api/categories/create", handlers.CreateCategory(conn))

	http.HandleFunc("/api/products", handlers.GetProducts(conn))
	http.HandleFunc("/api/products/create", handlers.CreateProduct(conn))
	http.HandleFunc("/api/products/", handlers.ProductByID(conn))

	http.HandleFunc("/api/orders", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			handlers.CreateOrder(conn)(w, r)
			return
		}

		if r.Method == http.MethodGet {
			handlers.GetOrders(conn)(w, r)
			return
		}

		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
	})
	http.HandleFunc("/api/orders/", handlers.GetOrderByID(conn))
	http.HandleFunc("/api/admin/orders", handlers.GetOrders(conn))
	http.HandleFunc("/api/admin/orders/", handlers.UpdateOrderStatus(conn))
}
