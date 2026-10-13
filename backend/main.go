package main

import (
	"context"
	"fmt"
	"log"
	"net/http"

	"backend/config"
	"backend/routes"
)

func main() {
	conn := config.ConnectDatabase()
	defer conn.Close(context.Background())

	routes.SetupRoutes(conn)

	fmt.Println("Server running on http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
