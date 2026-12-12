package main

import (
	"fmt"
	"log"
	"net/http"

	"backend/config"
	"backend/routes"
)

func main() {
	pool := config.ConnectDatabase()
	defer pool.Close()

	routes.SetupRoutes(pool)

	fmt.Println("Server running on http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
