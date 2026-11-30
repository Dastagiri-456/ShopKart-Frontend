# ShopKart – Electronics E-Commerce Application

## 1. Project Introduction

ShopKart is an electronics e-commerce web application developed to make online shopping simple and convenient.

Customers can browse electronic products, search products, add items to their shopping cart, place orders and track their orders.

Administrators can manage products, categories and customer orders through an admin dashboard.

## 2. Technologies Used

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Axios
- Vite

### Database
- MySQL

### Development Tools
- Spring Tool Suite (STS)
- Visual Studio Code
- MySQL Workbench
- Postman
- Google Chrome

## 3. Main Features

### Customer Features
- Customer registration and login.
- Browse electronic products.
- Search and filter products.
- View product details.
- Add products to shopping cart.
- Update product quantities.
- Place orders.
- View order history.
- Track order status.
- View customer dashboard.

### Admin Features
- Admin login.
- Admin dashboard.
- Add, update and delete products.
- Manage product categories.
- View all customer orders.
- View order details.
- Update order status.
- View product, category and order counts.

## 4. Project Architecture

ShopKart follows a frontend-backend architecture.

- React handles the user interface.
- Spring Boot handles business logic and REST APIs.
- MySQL stores application data.
- Axios connects the React frontend with backend APIs.
- JWT is used for authentication and authorization.

## 5. Database

Database name: `shopkart_db`

MySQL is used to store information related to users, products, categories, carts and orders.

## 6. Running the Project

### Backend
1. Open the Spring Boot project in Spring Tool Suite.
2. Configure the MySQL database connection.
3. Run `ShopKart1Application.java`.
4. The backend runs on `http://localhost:8082`.

### Frontend
1. Open the frontend project in Visual Studio Code.
2. Open the terminal.
3. Run:

```bash
npm install
npm run dev
```

4. Open `http://localhost:5173` in your browser.

## 7. Future Enhancements

- Online payment gateway integration.
- Email notifications for orders.
- Product reviews and ratings.
- Wishlist functionality.
- Improved reporting and analytics.

## 8. Conclusion

ShopKart is a full-stack electronics e-commerce application developed using Java, Spring Boot, React.js and MySQL. This project demonstrates practical knowledge of frontend development, backend development, database connectivity, REST APIs, authentication and e-commerce workflows.