# Node.js HTTP Server

This project demonstrates how to create an HTTP server using Node.js and its built-in modules.

## Topics Covered

- HTTP Server using `http` module
- File System (`fs`) Module
- Path (`path`) Module
- OS (`os`) Module
- URL Handling (`url`) Module
- Reading and Writing JSON Files
- Handling HTTP Routes
- Query Parameters
- IPv4 Address Validation
- IP Address Classes (A, B, C, D, E)
- Whitelist and Blacklist
- Request Logging
- Prompts and User Input
- Using External Packages (`chalk`, `colors`, `validator`, `prompt`)

## Project Structure

```text
NodeJS-HTTP-Server/
├── server.js
├── employees.json
├── new_employees.json
├── package.json
├── README.md
└── Other data files (created by the program)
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

Enter your name, email, and IPv4 address when prompted.

The server runs on:

```text
http://localhost:8080
```

## Available Routes

| Route | Description |
|---|---|
| `/` | Welcome page |
| `/users` | Save user information |
| `/products` | Save product information |
| `/books` | Save book information |
| `/display` | Display saved information |
| `/api/employees/classA` | Get Class A employees |
| `/api/employees/classB` | Get Class B employees |
| `/api/employees/classC` | Get Class C employees |
| `/api/employees/classD` | Get Class D employees |
| `/api/employees/classE` | Get Class E employees |
| `/admin/delete-class-e` | Delete Class E employees |
| `/admin/update-class-d` | Update Class D employees |
| `/admin/insert-new-employees` | Insert new employees |
| `/admin/class-c` | Retrieve Class C employees |
| `/chat` | Chat functionality |

## Purpose

The purpose of this project is to practice creating an HTTP server, handling requests and responses, working with files, validating IP addresses, and understanding Node.js modules.

## Author

Muhammad Ilyas

GitHub: https://github.com/milyas-io