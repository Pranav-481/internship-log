package handlers

import (
	"backend/middleware"
	"backend/models"
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type OrderItemRequest struct {
	Product struct {
		ID int64 `json:"id"`
	} `json:"product"`
	Quantity int `json:"quantity"`
}

type CreateOrderRequest struct {
	UserID          int64                  `json:"userId"`
	Items           []OrderItemRequest     `json:"items"`
	ShippingAddress models.ShippingAddress `json:"shippingAddress"`
	PaymentMethod   string                 `json:"paymentMethod"`
	Notes           string                 `json:"notes"`
}

func CreateOrder(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		var request CreateOrderRequest

		err := json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		userID, ok := r.Context().Value(middleware.UserIDKey).(int64)

		if !ok || userID <= 0 {
			http.Error(w, "Unauthorized user", http.StatusUnauthorized)
			return
		}

		if len(request.Items) == 0 {
			http.Error(w, "Order must contain at least one item", http.StatusBadRequest)
			return
		}

		tx, err := conn.Begin(context.Background())
		if err != nil {
			http.Error(w, "Failed to start transaction", http.StatusInternalServerError)
			return
		}
		defer tx.Rollback(context.Background())

		var userName string
		var userEmail string

		err = tx.QueryRow(
			r.Context(),
			`SELECT name, email
			 FROM users
			 WHERE id = $1`,
			userID,
		).Scan(&userName, &userEmail)

		if err != nil {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}

		type itemData struct {
			ProductID int64
			Price     float64
			Quantity  int
			Name      string
		}

		items := make([]itemData, 0)

		var subtotal float64

		for _, item := range request.Items {
			if item.Product.ID <= 0 {
				http.Error(w, "Invalid product ID", http.StatusBadRequest)
				return
			}

			if item.Quantity <= 0 {
				http.Error(w, "Quantity must be greater than zero", http.StatusBadRequest)
				return
			}

			var (
				productName string
				price       float64
				stock       int
			)

			err = tx.QueryRow(
				context.Background(),
				`SELECT name, price, stock
				 FROM products
				 WHERE id = $1
				 FOR UPDATE`,
				item.Product.ID,
			).Scan(&productName, &price, &stock)

			if err != nil {
				http.Error(w, "Product not found", http.StatusNotFound)
				return
			}

			if stock < item.Quantity {
				http.Error(
					w,
					"Insufficient stock for product: "+productName,
					http.StatusBadRequest,
				)
				return
			}

			items = append(items, itemData{
				ProductID: item.Product.ID,
				Price:     price,
				Quantity:  item.Quantity,
				Name:      productName,
			})

			subtotal += price * float64(item.Quantity)
		}

		// Normalize and validate payment method
		request.PaymentMethod = strings.ToLower(
			strings.TrimSpace(request.PaymentMethod),
		)

		validPaymentMethods := map[string]bool{
			"credit_card":      true,
			"cash_on_delivery": true,
			"bank_transfer":    true,
		}

		if !validPaymentMethods[request.PaymentMethod] {
			http.Error(w, "Invalid payment method", http.StatusBadRequest)
			return
		}

		// Calculate shipping fee
		shippingFee := 50.0

		if subtotal >= 500 {
			shippingFee = 0
		}

		// Calculate COD fee
		codFee := 0.0

		if request.PaymentMethod == "cash_on_delivery" {
			codFee = 10
		}

		// Calculate final amount
		totalAmount := subtotal + shippingFee + codFee

		shippingAddressJSON, err := json.Marshal(request.ShippingAddress)
		if err != nil {
			http.Error(w, "Failed to process shipping address", http.StatusInternalServerError)
			return
		}

		var orderID int64
		var createdAt time.Time

		orderNumber := "SC-" + strconv.FormatInt(time.Now().UnixNano(), 10)
		trackingNumber := "TRK-" + strconv.FormatInt(time.Now().UnixNano(), 10)

		err = tx.QueryRow(
			context.Background(),
			`INSERT INTO orders
     (
        user_id,
        total_amount,
        status,
        order_number,
        user_name,
        user_email,
        shipping_address,
        payment_method,
        subtotal,
        shipping_fee,
        tracking_number,
        notes,
        updated_at
     )
     VALUES
     (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP
     )
     RETURNING id, created_at`,
			userID,
			totalAmount,
			"pending",
			orderNumber,
			userName,
			userEmail,
			shippingAddressJSON,
			request.PaymentMethod,
			subtotal,
			shippingFee,
			trackingNumber,
			request.Notes,
		).Scan(&orderID, &createdAt)

		if err != nil {
			http.Error(w, "Failed to create order", http.StatusInternalServerError)
			return
		}

		orderItems := make([]models.OrderItem, 0)

		for _, item := range items {
			var orderItemID int64

			err = tx.QueryRow(
				context.Background(),
				`INSERT INTO order_items
					(order_id, product_id, quantity, price)
				 VALUES ($1, $2, $3, $4)
				 RETURNING id`,
				orderID,
				item.ProductID,
				item.Quantity,
				item.Price,
			).Scan(&orderItemID)

			if err != nil {
				http.Error(w, "Failed to create order item", http.StatusInternalServerError)
				return
			}

			_, err = tx.Exec(
				context.Background(),
				`UPDATE products
				 SET stock = stock - $1
				 WHERE id = $2`,
				item.Quantity,
				item.ProductID,
			)

			if err != nil {
				http.Error(w, "Failed to update product stock", http.StatusInternalServerError)
				return
			}

			orderItems = append(orderItems, models.OrderItem{
				ID:           orderItemID,
				ProductID:    item.ProductID,
				ProductName:  item.Name,
				ProductPrice: item.Price,
				Quantity:     item.Quantity,
				TotalPrice:   item.Price * float64(item.Quantity),
			})
		}

		err = tx.Commit(context.Background())
		if err != nil {
			http.Error(w, "Failed to save order", http.StatusInternalServerError)
			return
		}

		request.ShippingAddress.UserID = userID
		order := models.Order{
			ID:              orderID,
			OrderNumber:     orderNumber,
			UserID:          userID,
			UserName:        userName,
			UserEmail:       userEmail,
			Items:           orderItems,
			ShippingAddress: request.ShippingAddress,
			PaymentMethod:   request.PaymentMethod,
			Subtotal:        subtotal,
			ShippingFee:     shippingFee,
			CODFee:          codFee,
			TotalAmount:     totalAmount,
			Status:          "pending",
			TrackingNumber:  trackingNumber,
			CreatedAt:       createdAt,
			UpdatedAt:       createdAt,
			Notes:           request.Notes,
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(order)
	}
}

func GetOrders(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
		role, roleOK := r.Context().Value(middleware.UserRoleKey).(string)

		if !ok || !roleOK {
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		query := `SELECT
    id,
    user_id,
    total_amount,
    status,
    created_at,
    COALESCE(order_number, 'SC-' || id::text),
    COALESCE(user_name, ''),
    COALESCE(user_email, ''),
    COALESCE(shipping_address, '{}'::jsonb),
    COALESCE(payment_method, ''),
    COALESCE(subtotal, 0),
    COALESCE(shipping_fee, 0),
    COALESCE(tracking_number, ''),
    COALESCE(notes, ''),
    COALESCE(updated_at, created_at)
FROM orders`

		var rows pgx.Rows
		var err error

		if role == "admin" || role == "owner" {
			rows, err = conn.Query(
				context.Background(),
				query+` ORDER BY id DESC`,
			)
		} else {
			rows, err = conn.Query(
				context.Background(),
				query+` WHERE user_id = $1 ORDER BY id DESC`,
				userID,
			)
		}

		if err != nil {
			http.Error(w, "Failed to fetch orders", http.StatusInternalServerError)
			return
		}

		orders := make([]models.Order, 0)

		for rows.Next() {
			var order models.Order
			var shippingAddressJSON []byte

			err := rows.Scan(
				&order.ID,
				&order.UserID,
				&order.TotalAmount,
				&order.Status,
				&order.CreatedAt,
				&order.OrderNumber,
				&order.UserName,
				&order.UserEmail,
				&shippingAddressJSON,
				&order.PaymentMethod,
				&order.Subtotal,
				&order.ShippingFee,
				&order.TrackingNumber,
				&order.Notes,
				&order.UpdatedAt,
			)

			if err != nil {
				rows.Close()
				http.Error(w, "Failed to read orders", http.StatusInternalServerError)
				return
			}

			if len(shippingAddressJSON) > 0 {
				err = json.Unmarshal(shippingAddressJSON, &order.ShippingAddress)
				if err != nil {
					rows.Close()
					http.Error(w, "Failed to read shipping address", http.StatusInternalServerError)
					return
				}
			}

			order.Items = make([]models.OrderItem, 0)

			orders = append(orders, order)
		}

		if err := rows.Err(); err != nil {
			rows.Close()
			http.Error(w, "Failed to read orders", http.StatusInternalServerError)
			return
		}

		rows.Close()

		for i := range orders {
			itemRows, err := conn.Query(
				context.Background(),
				`SELECT
    oi.id,
    oi.product_id,
    p.name,
    oi.price,
    oi.quantity,
    COALESCE(p.image, '')
FROM order_items oi
JOIN products p ON p.id = oi.product_id
WHERE oi.order_id = $1
ORDER BY oi.id`,
				orders[i].ID,
			)

			if err != nil {
				http.Error(w, "Failed to fetch order items", http.StatusInternalServerError)
				return
			}

			for itemRows.Next() {
				var item models.OrderItem

				err := itemRows.Scan(
					&item.ID,
					&item.ProductID,
					&item.ProductName,
					&item.ProductPrice,
					&item.Quantity,
					&item.ProductImage,
				)

				if err != nil {
					itemRows.Close()
					http.Error(w, "Failed to read order items", http.StatusInternalServerError)
					return
				}

				item.TotalPrice = item.ProductPrice * float64(item.Quantity)

				orders[i].Items = append(orders[i].Items, item)
			}

			if err := itemRows.Err(); err != nil {
				itemRows.Close()
				http.Error(w, "Failed to read order items", http.StatusInternalServerError)
				return
			}

			itemRows.Close()
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(orders)
	}
}

func GetOrderByID(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		userID, ok := r.Context().Value(middleware.UserIDKey).(int64)
		role, roleOK := r.Context().Value(middleware.UserRoleKey).(string)

		if !ok || !roleOK {
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		idString := strings.TrimPrefix(r.URL.Path, "/api/orders/")

		orderID, err := strconv.ParseInt(idString, 10, 64)
		if err != nil || orderID <= 0 {
			http.Error(w, "Invalid order ID", http.StatusBadRequest)
			return
		}

		var order models.Order
		var shippingAddressJSON []byte

		query := `SELECT
			id,
			user_id,
			total_amount,
			status,
			created_at,
			COALESCE(order_number, 'SC-' || id::text),
			COALESCE(user_name, ''),
			COALESCE(user_email, ''),
			COALESCE(shipping_address, '{}'::jsonb),
			COALESCE(payment_method, ''),
			COALESCE(subtotal, 0),
			COALESCE(shipping_fee, 0),
			CASE
				WHEN payment_method = 'cash_on_delivery' THEN 10.0
				ELSE 0.0
			END,
			COALESCE(tracking_number, ''),
			COALESCE(notes, ''),
			COALESCE(updated_at, created_at)
		FROM orders
		WHERE id = $1`

		var row pgx.Row

		if role == "admin" || role == "owner" {
			row = conn.QueryRow(r.Context(), query, orderID)
		} else {
			row = conn.QueryRow(
				r.Context(),
				query+` AND user_id = $2`,
				orderID,
				userID,
			)
		}

		err = row.Scan(
			&order.ID,
			&order.UserID,
			&order.TotalAmount,
			&order.Status,
			&order.CreatedAt,
			&order.OrderNumber,
			&order.UserName,
			&order.UserEmail,
			&shippingAddressJSON,
			&order.PaymentMethod,
			&order.Subtotal,
			&order.ShippingFee,
			&order.CODFee,
			&order.TrackingNumber,
			&order.Notes,
			&order.UpdatedAt,
		)

		if err != nil {
			http.Error(w, "Order not found", http.StatusNotFound)
			return
		}

		if len(shippingAddressJSON) > 0 {
			err = json.Unmarshal(shippingAddressJSON, &order.ShippingAddress)
			if err != nil {
				http.Error(w, "Failed to read shipping address", http.StatusInternalServerError)
				return
			}
		}

		rows, err := conn.Query(
			r.Context(),
			`SELECT
				oi.id,
				oi.product_id,
				p.name,
				oi.price,
				oi.quantity,
				COALESCE(p.image, '')
			FROM order_items oi
			JOIN products p ON p.id = oi.product_id
			WHERE oi.order_id = $1
			ORDER BY oi.id`,
			orderID,
		)

		if err != nil {
			http.Error(w, "Failed to fetch order items", http.StatusInternalServerError)
			return
		}

		defer rows.Close()

		order.Items = make([]models.OrderItem, 0)

		for rows.Next() {
			var item models.OrderItem

			err := rows.Scan(
				&item.ID,
				&item.ProductID,
				&item.ProductName,
				&item.ProductPrice,
				&item.Quantity,
				&item.ProductImage,
			)

			if err != nil {
				http.Error(w, "Failed to read order items", http.StatusInternalServerError)
				return
			}

			item.TotalPrice = item.ProductPrice * float64(item.Quantity)

			order.Items = append(order.Items, item)
		}

		if err := rows.Err(); err != nil {
			http.Error(w, "Failed to read order items", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(order)
	}
}

func UpdateOrderStatus(conn *pgxpool.Pool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPatch {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		idString := strings.TrimPrefix(r.URL.Path, "/api/admin/orders/")
		idString = strings.TrimSuffix(idString, "/status")

		orderID, err := strconv.ParseInt(idString, 10, 64)
		if err != nil {
			http.Error(w, "Invalid order ID", http.StatusBadRequest)
			return
		}

		var request struct {
			Status         string `json:"status"`
			TrackingNumber string `json:"trackingNumber"`
		}

		err = json.NewDecoder(r.Body).Decode(&request)
		if err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		validStatuses := map[string]bool{
			"pending":    true,
			"processing": true,
			"shipped":    true,
			"delivered":  true,
			"cancelled":  true,
		}

		if !validStatuses[request.Status] {
			http.Error(w, "Invalid order status", http.StatusBadRequest)
			return
		}

		var order models.Order

		err = conn.QueryRow(
			context.Background(),
			`UPDATE orders
			 SET status = $1,
			     tracking_number = $2,
			     updated_at = CURRENT_TIMESTAMP
			 WHERE id = $3
			 RETURNING id, user_id, total_amount, status, created_at, updated_at`,
			request.Status,
			request.TrackingNumber,
			orderID,
		).Scan(
			&order.ID,
			&order.UserID,
			&order.TotalAmount,
			&order.Status,
			&order.CreatedAt,
			&order.UpdatedAt,
		)

		if err != nil {
			http.Error(w, "Order not found", http.StatusNotFound)
			return
		}

		order.OrderNumber = "SC-" + strconv.FormatInt(order.ID, 10)
		order.TrackingNumber = request.TrackingNumber

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(order)
	}
}
