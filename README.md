# 🛒 E-Commerce Web Application

A full-stack E-Commerce Web Application built using **Go (Golang), React.js, and PostgreSQL**. The application provides a complete foundation for managing users, products, categories, authentication, and product browsing through REST APIs.

---

## 📌 Project Overview

This project is a full-stack e-commerce application developed as part of an internship project.

The main objective is to understand and implement communication between:

**React Frontend → Go REST API → PostgreSQL Database**

The application follows a clean separation between frontend, backend, and database layers.

---

## ✨ Features

### 👤 User Management
- User registration
- User login
- User authentication
- User profile management
- Role-based user access
- Secure password handling

### 🛍️ Product Management
- View all products
- View product details
- Product categories
- Product search
- Product information management
- Product availability

### 📂 Category Management
- View product categories
- Create categories
- Update categories
- Delete categories
- Filter products by category

### 🔐 Authentication
- User registration
- User login
- Authentication handling
- Protected API routes
- User session management

### 🔎 Product Search
- Search products by name
- Search products by category
- Filter available products

### 🗄️ Database
- PostgreSQL database
- Relational database design
- User and product relationships
- Category and product relationships
- Persistent data storage

---

## 🏗️ System Architecture

```text
                    ┌──────────────────────┐
                    │      User / Client   │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │   React Frontend     │
                    │      (UI Layer)      │
                    └──────────┬───────────┘
                               │
                         REST API / HTTP
                               │
                               ▼
                    ┌──────────────────────┐
                    │    Go Backend        │
                    │    REST API          │
                    └──────────┬───────────┘
                               │
                          SQL Queries
                               │
                               ▼
                    ┌──────────────────────┐
                    │ PostgreSQL Database  │
                    └──────────────────────┘