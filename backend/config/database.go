package config

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
)

func ConnectDatabase() *pgxpool.Pool {

	databaseURL := os.Getenv("DATABASE_URL")

	if databaseURL == "" {
		log.Fatal("DATABASE_URL environment variable is not set")
	}

	pool, err := pgxpool.New(context.Background(), databaseURL)

	if err != nil {
		log.Fatal("Database connection failed:", err)
	}

	if err := pool.Ping(context.Background()); err != nil {
		pool.Close()
		log.Fatal("Database ping failed:", err)
	}

	fmt.Println("Database connection pool established successfully!")

	return pool
}
