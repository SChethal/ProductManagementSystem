# Product Management System REST API

A Spring Boot REST API with a Bootstrap 5 + Vanilla JavaScript frontend to manage inventory products.

## Features
- Home page with separate Add, Update, Delete, View and Reports screens
- Delete confirmation using a Bootstrap modal, and search by product ID
- Summary of products, units, stock value and items to restock
- In stock, low stock and out of stock badges with stock level bars
- Reports by minimum price, category and top stock
- Validation in the browser, DTO, service and entity, with JSON error messages

## Tech stack
- Java 17+, Spring Boot 4.1 (Web MVC, Data JPA, Validation), Maven
- MySQL 8
- HTML5, Bootstrap 5, JavaScript `fetch()`

## Architecture
`ProductController` -> `ProductService` / `ProductServiceImpl` -> `ProductRepository` -> MySQL table `Products`

| Column | Type | Constraint |
|---|---|---|
| ProductID | INT | Primary key, auto increment |
| ProductName | VARCHAR(100) | Not null |
| Category | VARCHAR(50) | Not null |
| Price | DECIMAL(10,2) | Not null, > 0 |
| Quantity | INT | Not null, >= 0 |

## Run the application
1. Start MySQL.
2. In Spring Tools: **File > Import > Maven > Existing Maven Projects**.
3. If your MySQL password is not `root`, set the environment variable `DB_PASSWORD`
   (**Run Configurations > Environment**).
4. **Run As > Spring Boot App**.
5. Open http://localhost:8080

Environment variables: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `SERVER_PORT`.

## API documentation
Base URL: `http://localhost:8080/api/v1/products`

| Operation | Method | Path | Input | Success |
|---|---|---|---|---|
| ProductAdd | POST | (base URL) | ProductDTO body | 201 |
| ProductDisplay | GET | (base URL) | - | 200 |
| ProductGetById | GET | `/{productId}` | path | 200 |
| ProductUpdate | PUT | `/{productId}` | path + body | 200 |
| ProductDelete | DELETE | `/{productId}` | path | 204 |
| Rep: Price | GET | `/reports/price?minPrice=500` | query | 200 |
| Rep: Category | GET | `/reports/category?category=Electronics` | query | 200 |
| Rep: TopStock | GET | `/reports/top-stock?limit=3` | query (1-100) | 200 |

Errors: `400` for invalid input, `404` when the product does not exist.

### Sample request
```http
POST /api/v1/products
Content-Type: application/json

{ "productName": "Wireless Mouse", "category": "Electronics", "price": 599.00, "quantity": 5 }
```

### Sample response (201 Created)
```json
{ "productId": 1, "productName": "Wireless Mouse", "category": "Electronics",
  "price": 599.00, "quantity": 5, "lowStock": true }
```

### Sample validation error (400)
```json
{ "timestamp": "...", "status": 400, "message": "Validation failed",
  "errors": { "price": "Price must be greater than 0" } }
```

A product is **low stock** when its quantity is below `app.low-stock-threshold` (default 10).

## Screenshots

### Application started in Spring Tools
![Application started in Spring Tools](screenshots/01-console-started.png)

### Home page with cards
![Home page with cards](screenshots/02-home.png)

### Product added
![Product added](screenshots/03-add.png)

### Form validation
![Form validation](screenshots/04-validation.png)

### Editing a product
![Editing a product](screenshots/05-edit.png)

### Delete confirmation
![Delete confirmation](screenshots/06-delete.png)

### Minimum price report
![Minimum price report](screenshots/07-report-price.png)

### Category report
![Category report](screenshots/08-report-category.png)

### Top stock report
![Top stock report](screenshots/09-report-top-stock.png)

### Products table in MySQL
![Products table in MySQL](screenshots/10-database.png)

### All products table
![All products table](screenshots/11-view-products.png)

## Running the tests
Right-click the project in Spring Tools, then **Run As > JUnit Test**. The tests do not need MySQL.
