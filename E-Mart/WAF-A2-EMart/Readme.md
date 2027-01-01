# E-Mart – Online Shopping Platform

E-Mart is a full-stack e-commerce web application developed as part of the **CS457 – Web Application Frameworks** course at Quaid-i-Azam University.

The application provides an online shopping experience where users can browse products, search for items, manage their shopping carts, place orders, and manage their accounts. It also includes an administrative dashboard for managing the platform.

## Features

### Customer Features
- User registration and login.
- Google and Facebook authentication.
- Browse products and categories.
- Search for products.
- View product details and images.
- Add products to the shopping cart.
- Manage cart quantities.
- Place orders.
- View user profile.
- Submit product reviews.
- View advertisements and promotions.

### Admin Features
- Admin dashboard.
- Manage products.
- Manage categories.
- Manage users.
- Manage orders.
- Manage advertisements.

### Security
- JWT-based authentication.
- Password handling.
- Role-based access control.
- Helmet security middleware.
- CORS configuration.
- API rate limiting.
- Request validation and error handling.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Styling | CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Security | Helmet, CORS, Express Rate Limit |

## Project Structure

```text
E-Mart/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Shop.jsx
│   │   │   ├── Auth.jsx
│   │   │   ├── Account.jsx
│   │   │   └── Admin.jsx
│   │   │
│   │   ├── lib/
│   │   ├── styles.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
│
├── server/
│   ├── config/
│   │   ├── env.js
│   │   └── .env.example
│   │
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

*The structure above describes the main project organization; adjust filenames if your actual folder structure differs.*

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB

### 1. Clone the Repository

```bash
git clone https://github.com/milyas-io/Web-Application-Framework-WAF-.git
```

Navigate to the project directory:

```bash
cd Web-Application-Framework-WAF-/E-Mart
```

### 2. Configure the Backend

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` and configure the required environment variables.

Example:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/emart
JWT_SECRET=your_secure_secret
```

Additional environment variables may be required for social authentication and other integrations.

### 3. Start the Backend

```bash
npm start
```

The backend API runs on:

```text
http://localhost:5000
```

### 4. Configure the Frontend

Open another terminal and navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the frontend URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## API Overview

The backend exposes REST API endpoints for authentication and shopping operations.

| Base Route | Description |
|---|---|
| `/api/auth` | Authentication operations |
| `/api` | Shopping and application operations |

## Database Models

The application uses MongoDB with Mongoose models for:

- User
- OTP
- Category
- Product
- Advertisement
- Order
- Review

## Security and Configuration

- Environment variables are used for sensitive configuration.
- JWT tokens are used for authenticated requests.
- Admin-only operations are protected through role-based authorization.
- API requests are protected using rate limiting and security middleware.

**Important:** Never commit your actual `.env` file or private credentials to GitHub.

## Academic Information

**Course:** CS457 – Web Application Frameworks  
**Project:** Assignment 2 – E-Mart  
**Institution:** Quaid-i-Azam University, Islamabad

## Author

**Muhammad Ilyas**

- GitHub: [milyas-io](https://github.com/milyas-io)
- LinkedIn: [Muhammad Ilyas](https://www.linkedin.com/in/muhammad-ilyas-ml/)

---

*Developed as an academic project to demonstrate full-stack web application development using React, Node.js, Express.js, and MongoDB.*