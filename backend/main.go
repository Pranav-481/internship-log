package main

import (
	"fmt"
	"log"
	"net/http"

	"backend/config"
	"backend/routes"

	"github.com/joho/godotenv"
)

func main() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file:", err)
	}

	pool := config.ConnectDatabase()
	defer pool.Close()

	routes.SetupRoutes(pool)

	fmt.Println("Server running on http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
