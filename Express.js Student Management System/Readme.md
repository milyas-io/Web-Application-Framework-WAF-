# Express.js Student Management System

This project is a simple Student Management System built using Node.js, Express.js, and EJS.

It allows users to view, add, edit, and delete student records.

## Topics Covered

- Node.js and Express.js
- Express Routing (GET and POST)
- EJS Template Engine
- Middleware
- Student CRUD Operations
- Form Handling
- Input Validation
- Admin Authorization
- IP Address Access Control
- Request Rate Limiting
- Request Logging
- Error Handling
- File System (`fs`) Module

## Project Structure

```text
Express-Student-Management/
│
├── data/
│   └── student.js
│
├── logs/
│   └── requests.log
│
├── views/
│   ├── index.ejs
│   ├── add.ejs
│   ├── edit.ejs
│   └── error.ejs
│
├── server.js
├── package.json
└── README.md
```

## Installation

Install the required dependencies:

```bash
npm install
```

## How to Run

Start the server:

```bash
node server.js
```

Open your browser and visit:

```text
http://localhost:3000
```

## Features

- View all student records.
- Add new students.
- Edit existing student information.
- Delete student records.
- Validate student input.
- Restrict administrative operations.
- Block requests from specified IP addresses.
- Limit excessive requests.
- Maintain request and activity logs.
- Handle invalid routes and server errors.

## Purpose

The purpose of this project is to understand Express.js, middleware, routing, EJS templates, form handling, CRUD operations, and basic request security.

## Author

Muhammad Ilyas

GitHub: https://github.com/milyas-io