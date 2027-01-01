# Multi-Database Resume Management System

A Node.js and Express.js web application that manages professional resumes and provides product management REST APIs using MongoDB. The application supports resume creation, viewing, updating, deletion, file uploads, and optional connectivity to a second MongoDB database.

## Features

### 1. Resume Management
- Create professional resumes.
- View all saved resumes.
- View individual resume details.
- Update existing resumes.
- Delete resumes.
- Upload profile images.
- Upload supporting documents, such as educational and experience certificates.

### 2. Resume Information
The application supports the following information:

- Personal information
- Education and qualifications
- Certifications
- Professional experience
- Skills
- Languages
- Hobbies
- Projects
- Professional summary
- Research statement
- Supporting documents

### 3. Product REST API
Provides REST API functionality for managing product records, including:

- Retrieve all products.
- Filter products by price range.
- Search products by name.
- Find expired products.
- Find products with low quantities.
- Filter products by firm name.
- Delete expired products.
- Update product prices by firm.

### 4. Multiple Database Connectivity
- Connects to a local MongoDB database.
- Supports an optional remote MongoDB Atlas connection.
- Creates separate models for local and remote product collections.
- Uses Mongoose for database operations.

### 5. Product Data Import
- Imports product records from a JSON file.
- Inserts imported records into the local database.
- Optionally imports the same records into the remote database.

---

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend JavaScript runtime |
| Express.js | Web application framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| EJS | Server-side page rendering |
| HTML & CSS | Frontend structure and styling |
| JavaScript | Application logic |
| Multer | File upload handling |
| Method-Override | Supports PUT/PATCH/DELETE form methods |
| dotenv | Environment variable management |

---

## Project Structure

```text
Multi-Database-Resume-Management/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── productController.js
│   ├── importController.js
│   └── resumeController.js
│
├── models/
│   ├── index.js
│   ├── product.js
│   └── resume.js
│
├── routes/
│   ├── productRoutes.js
│   └── resumeRoutes.js
│
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   │
│   ├── details.ejs
│   ├── edit.ejs
│   ├── error.ejs
│   ├── home.ejs
│   ├── newCV.ejs
│   └── resumeForm.ejs
│
├── public/
│   └── uploads/
│
├── data/
│   └── productsInformation.json
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB Community Server or MongoDB Atlas
- Git

### 1. Clone the Repository

```powershell
git clone https://github.com/milyas-io/Web-Application-Framework-WAF-.git
```

### 2. Navigate to the Project

```powershell
cd "Web-Application-Framework-WAF-/Multi-Database-Resume-Management"
```

### 3. Install Dependencies

```powershell
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000

LOCAL_MONGODB_URI=mongodb://127.0.0.1:27017/GroceryItems

REMOTE_MONGODB_URI=
```

For remote database connectivity, provide your MongoDB Atlas connection string in `REMOTE_MONGODB_URI`.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### 5. Start MongoDB

Make sure your local MongoDB service is running before starting the application.

On Windows PowerShell:

```powershell
Get-Service MongoDB
```

If the service is stopped:

```powershell
Start-Service MongoDB
```

### 6. Run the Application

```powershell
node server.js
```

The application will be available at:

**http://localhost:3000**

---

## Application Routes

| Route | Description |
|---|---|
| `/` | Redirects to the resumes section |
| `/resumes` | Displays all resumes |
| `/resumes/addNew` | Opens the new resume form |
| `/api/products` | Product REST API |

The application also supports individual resume operations, including viewing, editing, updating, and deleting records.

---

## Database Models

### Product Model

Stores product information, including:

- Product name
- Firm name
- Price
- Quantity
- Expiry date

### Resume Model

Stores professional resume information, including:

- Personal details
- Education
- Certifications
- Experience
- Projects
- Skills and languages
- Profile image
- Supporting documents

Both models use Mongoose schemas, with timestamps enabled.

---

## Learning Outcomes

Through this project, I practiced:

- Building server-side applications using Node.js and Express.js.
- Implementing MVC-style application organization.
- Designing REST APIs and handling HTTP requests.
- Connecting applications with multiple MongoDB databases.
- Creating and managing Mongoose schemas and models.
- Implementing CRUD operations.
- Rendering dynamic web pages using EJS.
- Handling file uploads and static files.
- Managing environment variables.
- Working with asynchronous JavaScript and error handling.

---

## Author

**Muhammad Ilyas**

BS Computer Science Undergraduate  
Quaid-i-Azam University, Islamabad

- GitHub: [milyas-io](https://github.com/milyas-io)
- LinkedIn: [Muhammad Ilyas](https://www.linkedin.com/in/muhammad-ilyas-ml/)

---

*This project was developed as part of Web Application Frameworks coursework.*