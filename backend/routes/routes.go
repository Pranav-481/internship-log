package routes

import (
	"net/http"

	"backend/handlers"
	"backend/middleware"

	"github.com/jackc/pgx/v5/pgxpool"
)

func SetupRoutes(conn *pgxpool.Pool) {

	// Admin and Owner user listing
	http.Handle("/api/users",
		middleware.AdminMiddleware(conn, handlers.GetUsers(conn)),
	)

	// Admin creates customers
	http.Handle("/api/users/create",
		middleware.AdminMiddleware(conn, handlers.CreateUser(conn)),
	)

	// Owner-only user management
	http.Handle("/api/owner/users",
		middleware.OwnerMiddleware(conn, handlers.GetUsers(conn)),
	)

	http.Handle("/api/owner/users/create",
		middleware.OwnerMiddleware(conn, handlers.OwnerCreateUser(conn)),
	)

	http.Handle("/api/owner/users/role",
		middleware.OwnerMiddleware(conn, handlers.OwnerUpdateUserRole(conn)),
	)

	http.Handle("/api/owner/users/delete",
		middleware.OwnerMiddleware(conn, handlers.OwnerDeleteUser(conn)),
	)

	// Public authentication
	http.HandleFunc("/api/auth/register", handlers.Register(conn))
	http.HandleFunc("/api/auth/login", handlers.Login(conn))

	// Authenticated user
	http.Handle("/api/auth/me",
		middleware.AuthMiddleware(conn, handlers.GetCurrentUser(conn)),
	)

	// Public category listing
	http.HandleFunc("/api/categories", handlers.GetCategories(conn))

	// Admin and Owner category management
	http.Handle("/api/categories/create",
		middleware.AdminMiddleware(conn, handlers.CreateCategory(conn)),
	)

	http.Handle("/api/categories/",
		middleware.AdminMiddleware(conn, handlers.DeleteCategory(conn)),
	)

	// Product routes
	http.HandleFunc("/api/products", handlers.GetProducts(conn))

	http.Handle("/api/products/create",
		middleware.AdminMiddleware(conn, handlers.CreateProduct(conn)),
	)

	http.Handle("/api/products/",
		handlers.ProductByID(conn),
	)

	// Admin and Owner order management
	http.Handle("/api/admin/orders",
		middleware.AdminMiddleware(conn, handlers.GetOrders(conn)),
	)

	http.Handle("/api/admin/orders/",
		middleware.AdminMiddleware(conn, handlers.UpdateOrderStatus(conn)),
	)

	// Authenticated customer order routes
	http.Handle("/api/orders",
		middleware.AuthMiddleware(conn,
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
		),
	)

	// Authenticated individual order details
	http.Handle("/api/orders/",
		middleware.AuthMiddleware(conn, handlers.GetOrderByID(conn)),
	)
}
