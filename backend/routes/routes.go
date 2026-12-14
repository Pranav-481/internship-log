package routes

import (
	"net/http"

	"backend/handlers"
	"backend/middleware"

	"github.com/jackc/pgx/v5/pgxpool"
)

func SetupRoutes(conn *pgxpool.Pool) {
	// Admin-only user management
	http.Handle("/api/users", middleware.AdminMiddleware(handlers.GetUsers(conn)))
	http.Handle("/api/users/create", middleware.AdminMiddleware(handlers.CreateUser(conn)))

	// Public authentication
	http.HandleFunc("/api/auth/register", handlers.Register(conn))
	http.HandleFunc("/api/auth/login", handlers.Login(conn))

	// Authenticated user
	http.Handle("/api/auth/me", middleware.AuthMiddleware(handlers.GetCurrentUser(conn)))

	// Public category listing
	http.HandleFunc("/api/categories", handlers.GetCategories(conn))

	// Admin-only category management
	http.Handle("/api/categories/create", middleware.AdminMiddleware(handlers.CreateCategory(conn)))
	http.Handle("/api/categories/", middleware.AdminMiddleware(handlers.DeleteCategory(conn)))

	http.HandleFunc("/api/products", handlers.GetProducts(conn))
	http.Handle("/api/products/create", middleware.AdminMiddleware(handlers.CreateProduct(conn)))
	http.HandleFunc("/api/products/", handlers.ProductByID(conn))

	// Admin-only order management
	http.Handle("/api/admin/orders", middleware.AdminMiddleware(handlers.GetOrders(conn)))
	http.Handle("/api/admin/orders/", middleware.AdminMiddleware(handlers.UpdateOrderStatus(conn)))

	// Authenticated customer order routes
	http.Handle("/api/orders", middleware.AuthMiddleware(
		http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Method == http.MethodPost {
				handlers.CreateOrder(conn)(w, r)
				return
			}

			if r.Method == http.MethodGet {
				handlers.GetOrders(conn)(w, r)
				return
			}

			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}),
	))
	// Authenticated individual order details
	http.Handle("/api/orders/", middleware.AuthMiddleware(handlers.GetOrderByID(conn)))
}
