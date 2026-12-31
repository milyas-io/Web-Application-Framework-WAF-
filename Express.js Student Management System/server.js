// ==========================================
// IMPORT MODULES
// ==========================================

const express = require("express");
const fs = require("fs");
const path = require("path");
const students = require("./data/student");


// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

const app = express();
const PORT = 3000;

const currentUser = { role: "admin" };

const trustedIPs = ["127.0.0.1", "::1"];
const blockedIPs = [];

const requestStore = new Map();
const deleteStore = new Map();


// ==========================================
// MIDDLEWARE CONFIGURATION
// ==========================================

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));


// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Get Client IP Address
function getClientIP(req) {
    return req.ip || req.socket.remoteAddress || "unknown";
}


// Write Logs to File
function writeLog(message) {
    const logFile = path.join(__dirname, "logs", "requests.log");

    fs.appendFile(logFile, message + "\n", error => {
        if (error) {
            console.error("Could not write log file:", error.message);
        }
    });
}


// ==========================================
// REQUEST LOGGING MIDDLEWARE
// ==========================================

app.use((req, res, next) => {
    const startTime = Date.now();

    res.on("finish", () => {
        const duration = Date.now() - startTime;

        const line = `${req.method} ${req.originalUrl} | ${new Date().toLocaleString()} | ${duration}ms`;

        console.log(line);
        writeLog(line);
    });

    next();
});


// ==========================================
// USER ATTACHMENT MIDDLEWARE
// ==========================================

app.use((req, res, next) => {
    req.user = currentUser;
    next();
});


// ==========================================
// IP ACCESS CONTROL & RATE LIMITING
// ==========================================

app.use((req, res, next) => {
    const ip = getClientIP(req);

    // Check Blocked IPs
    if (blockedIPs.includes(ip)) {
        return res.status(403).render("error", {
            title: "Access Blocked",
            message: "Requests from this IP address are blocked."
        });
    }

    // Allow Trusted IPs
    if (trustedIPs.includes(ip)) {
        return next();
    }

    const now = Date.now();
    const windowMs = 60 * 1000;
    const maxRequests = 30;

    const previous = requestStore.get(ip) || [];
    const recent = previous.filter(time => now - time < windowMs);

    if (recent.length >= maxRequests) {
        return res.status(429).render("error", {
            title: "Too Many Requests",
            message: "You have sent too many requests. Please try again after a minute."
        });
    }

    recent.push(now);
    requestStore.set(ip, recent);

    next();
});


// ==========================================
// ADMIN AUTHORIZATION MIDDLEWARE
// ==========================================

function adminOnly(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).render("error", {
            title: "Access Denied",
            message: "Viewer users can only view student records."
        });
    }

    next();
}


// ==========================================
// STUDENT VALIDATION MIDDLEWARE
// ==========================================

function validateStudent(req, res, next) {
    const name = String(req.body.name || "").trim();
    const department = String(req.body.department || "").trim();
    const age = Number(req.body.age);

    if (!name || !department || !req.body.age) {
        return res.status(400).render("error", {
            title: "Validation Error",
            message: "Name, age and department are required."
        });
    }

    if (!Number.isInteger(age) || age < 15 || age > 100) {
        return res.status(400).render("error", {
            title: "Validation Error",
            message: "Age must be a whole number between 15 and 100."
        });
    }

    if (name.length < 2 || department.length < 2) {
        return res.status(400).render("error", {
            title: "Validation Error",
            message: "Name and department must contain at least 2 characters."
        });
    }

    req.body.name = name;
    req.body.department = department;
    req.body.age = age;

    next();
}


// ==========================================
// DELETE REQUEST RATE LIMITING
// ==========================================

function limitDeleteRequests(req, res, next) {
    const ip = getClientIP(req);
    const now = Date.now();

    const windowMs = 60 * 1000;
    const maxDeletes = 3;

    const previous = deleteStore.get(ip) || [];
    const recent = previous.filter(time => now - time < windowMs);

    if (recent.length >= maxDeletes) {
        return res.status(429).render("error", {
            title: "Delete Limit Reached",
            message: "Too many delete requests. Please wait one minute and try again."
        });
    }

    recent.push(now);
    deleteStore.set(ip, recent);

    next();
}


// ==========================================
// STUDENT ID VALIDATION MIDDLEWARE
// ==========================================

function parseStudentId(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).render("error", {
            title: "Invalid Student ID",
            message: "The student ID is not valid."
        });
    }

    req.studentId = id;

    next();
}


// ==========================================
// ROUTES
// ==========================================

// HOME ROUTE - Display All Students
app.get("/", (req, res) => {
    res.render("index", {
        students,
        role: req.user.role
    });
});


// ==========================================
// ADD STUDENT
// ==========================================

// Display Add Student Form
app.get("/add", adminOnly, (req, res) => {
    res.render("add");
});


// Process Add Student Form
app.post("/add", adminOnly, validateStudent, (req, res) => {
    const newId = students.length > 0
        ? Math.max(...students.map(student => student.id)) + 1
        : 1;

    students.push({
        id: newId,
        name: req.body.name,
        age: req.body.age,
        department: req.body.department
    });

    writeLog(`ACTION ADD | Student ID ${newId} | ${new Date().toLocaleString()}`);

    res.redirect("/");
});


// ==========================================
// EDIT STUDENT
// ==========================================

// Display Edit Student Form
app.get("/edit/:id", adminOnly, parseStudentId, (req, res) => {
    const student = students.find(student => student.id === req.studentId);

    if (!student) {
        return res.status(404).render("error", {
            title: "Student Not Found",
            message: "The student record you are trying to edit does not exist."
        });
    }

    res.render("edit", { student });
});


// ==========================================
// UPDATE STUDENT
// ==========================================

app.post("/update/:id", adminOnly, parseStudentId, validateStudent, (req, res) => {
    const student = students.find(student => student.id === req.studentId);

    if (!student) {
        return res.status(404).render("error", {
            title: "Student Not Found",
            message: "The student record you are trying to update does not exist."
        });
    }

    student.name = req.body.name;
    student.age = req.body.age;
    student.department = req.body.department;

    writeLog(`ACTION UPDATE | Student ID ${student.id} | ${new Date().toLocaleString()}`);

    res.redirect("/");
});


// ==========================================
// DELETE STUDENT
// ==========================================

app.post("/delete/:id", adminOnly, limitDeleteRequests, parseStudentId, (req, res) => {
    const index = students.findIndex(student => student.id === req.studentId);

    if (index === -1) {
        return res.status(404).render("error", {
            title: "Student Not Found",
            message: "The student record you are trying to remove does not exist."
        });
    }

    const removedStudent = students[index];

    students.splice(index, 1);

    writeLog(`ACTION REMOVE | Student ID ${removedStudent.id} | ${new Date().toLocaleString()}`);

    res.redirect("/");
});


// ==========================================
// 404 - PAGE NOT FOUND
// ==========================================

app.use((req, res) => {
    res.status(404).render("error", {
        title: "Page Not Found",
        message: "The page you are looking for does not exist."
    });
});


// ==========================================
// GLOBAL ERROR HANDLING MIDDLEWARE
// ==========================================

app.use((err, req, res, next) => {
    console.error(err);

    writeLog(`ERROR | ${err.message} | ${new Date().toLocaleString()}`);

    res.status(500).render("error", {
        title: "Server Error",
        message: "Something went wrong while processing your request."
    });
});


// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});