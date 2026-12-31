const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const url = require("url");
const chalk = require("chalk");
const colors = require("colors");
const validator = require("validator");
const prompt = require("prompt");

const PORT = 8080;

const employeesFile = path.join(__dirname, "employees.json");
const newEmployeesFile = path.join(__dirname, "new_employees.json");

const logFile = path.join(__dirname, "log.txt");
const productsFile = path.join(__dirname, "products.txt");
const usersFile = path.join(__dirname, "users.txt");
const booksFile = path.join(__dirname, "books.txt");

const whiteFile = path.join(__dirname, "White.txt");
const blackFile = path.join(__dirname, "Black.txt");
const pendingFile = path.join(__dirname, "Pending.txt");

const chatFile = path.join(__dirname, "chat_history.txt");

function createFileIfNotExists(fileName) {
    try {
        if (!fs.existsSync(fileName)) {
            fs.writeFileSync(fileName, "");
        }
    } catch (error) {
        console.log("Error creating file:", error.message);
    }
}

createFileIfNotExists(logFile);
createFileIfNotExists(productsFile);
createFileIfNotExists(usersFile);
createFileIfNotExists(booksFile);
createFileIfNotExists(whiteFile);
createFileIfNotExists(blackFile);
createFileIfNotExists(pendingFile);
createFileIfNotExists(chatFile);

function readEmployees() {
    try {
        if (!fs.existsSync(employeesFile)) {
            return [];
        }

        const data = fs.readFileSync(employeesFile, "utf8");

        if (data.trim() === "") {
            return [];
        }

        const employees = JSON.parse(data);

        if (!Array.isArray(employees)) {
            return [];
        }

        return employees;
    } catch (error) {
        console.log("Error reading employees.json:", error.message);
        return [];
    }
}

function saveEmployees(employees) {
    try {
        fs.writeFileSync(
            employeesFile,
            JSON.stringify(employees, null, 2)
        );

        return true;
    } catch (error) {
        console.log("Error saving employees.json:", error.message);
        return false;
    }
}

function getIPClass(ip) {
    if (!validator.isIP(ip, 4)) {
        return null;
    }

    const firstNumber = parseInt(ip.split(".")[0]);

    if (firstNumber >= 1 && firstNumber <= 126) {
        return "A";
    }

    if (firstNumber >= 128 && firstNumber <= 191) {
        return "B";
    }

    if (firstNumber >= 192 && firstNumber <= 223) {
        return "C";
    }

    if (firstNumber >= 224 && firstNumber <= 239) {
        return "D";
    }

    if (firstNumber >= 240 && firstNumber <= 255) {
        return "E";
    }

    return null;
}

function getEmployeesByClass(className) {
    const employees = readEmployees();

    return employees.filter(function(employee) {
        return getIPClass(employee.ipAddress) === className;
    });
}

function deleteClassEEmployees() {
    const employees = readEmployees();

    const remainingEmployees = employees.filter(function(employee) {
        return getIPClass(employee.ipAddress) !== "E";
    });

    return saveEmployees(remainingEmployees);
}

function updateClassDEmployees() {
    const employees = readEmployees();

    for (let i = 0; i < employees.length; i++) {
        if (getIPClass(employees[i].ipAddress) === "D") {
            employees[i].company = "XYZ Corp";
        }
    }

    return saveEmployees(employees);
}

function insertNewEmployees() {
    try {
        if (!fs.existsSync(newEmployeesFile)) {
            console.log("new_employees.json not found.");
            return false;
        }

        const data = fs.readFileSync(newEmployeesFile, "utf8");

        if (data.trim() === "") {
            console.log("new_employees.json is empty.");
            return false;
        }

        const newEmployees = JSON.parse(data);

        if (!Array.isArray(newEmployees)) {
            console.log("Invalid new employee data.");
            return false;
        }

        const employees = readEmployees();

        let highestId = 0;

        for (let i = 0; i < employees.length; i++) {
            const currentId = Number(employees[i].id);

            if (currentId > highestId) {
                highestId = currentId;
            }
        }

        const usedIds = new Set();

        for (let i = 0; i < employees.length; i++) {
            usedIds.add(Number(employees[i].id));
        }

        for (let i = 0; i < newEmployees.length; i++) {
            let id = Number(newEmployees[i].id);

            if (!Number.isInteger(id) || usedIds.has(id)) {
                highestId++;
                id = highestId;
            }

            while (usedIds.has(id)) {
                highestId++;
                id = highestId;
            }

            newEmployees[i].id = id;
            usedIds.add(id);
        }

        employees.push(...newEmployees);

        return saveEmployees(employees);
    } catch (error) {
        console.log("Error inserting employees:", error.message);
        return false;
    }
}

function retrieveClassCEmployees() {
    return getEmployeesByClass("C");
}

function getNetworkAddress(ip) {
    const parts = ip.split(".").map(Number);
    const firstNumber = parts[0];

    if (firstNumber >= 1 && firstNumber <= 126) {
        return parts[0] + ".0.0.0";
    }

    if (firstNumber >= 128 && firstNumber <= 191) {
        return parts[0] + "." + parts[1] + ".0.0";
    }

    if (firstNumber >= 192 && firstNumber <= 223) {
        return (
            parts[0] +
            "." +
            parts[1] +
            "." +
            parts[2] +
            ".0"
        );
    }

    return ip;
}

function readIPFile(fileName) {
    try {
        if (!fs.existsSync(fileName)) {
            return [];
        }

        const data = fs.readFileSync(fileName, "utf8");

        return data
            .split(/\r?\n/)
            .map(function(ip) {
                return ip.trim();
            })
            .filter(function(ip) {
                return validator.isIP(ip, 4);
            });
    } catch (error) {
        console.log("Error reading IP file:", error.message);
        return [];
    }
}

function authenticateIP(ip) {
    const whiteList = readIPFile(whiteFile);
    const blackList = readIPFile(blackFile);

    if (blackList.includes(ip)) {
        return "blocked";
    }

    if (whiteList.includes(ip)) {
        return "success";
    }

    const userNetwork = getNetworkAddress(ip);

    for (let i = 0; i < whiteList.length; i++) {
        if (getNetworkAddress(whiteList[i]) === userNetwork) {
            return "warning";
        }
    }

    try {
        fs.appendFileSync(pendingFile, ip + "\n");
    } catch (error) {
        console.log("Error writing Pending.txt:", error.message);
    }

    return "pending";
}

function addLog(requestURL, queryCount) {
    try {
        let serialNumber = 1;

        if (fs.existsSync(logFile)) {
            const oldData = fs.readFileSync(logFile, "utf8").trim();

            if (oldData !== "") {
                serialNumber = oldData.split("\n").length + 1;
            }
        }

        const currentDate = new Date();

        const date = currentDate.toLocaleDateString();
        const time = currentDate.toLocaleTimeString();

        const log =
            serialNumber +
            " | " +
            date +
            " | " +
            time +
            " | " +
            requestURL +
            " | Query Parameters: " +
            queryCount +
            "\n";

        fs.appendFileSync(logFile, log);
    } catch (error) {
        console.log("Log error:", error.message);
    }
}

function saveUser(query) {
    const data =
        "ID: " +
        (query.id || "") +
        ", Name: " +
        (query.name || "") +
        ", Age: " +
        (query.age || "") +
        ", City: " +
        (query.city || "") +
        ", University: " +
        (query.uni || "") +
        "\n";

    fs.appendFileSync(usersFile, data);
}

function saveProduct(query) {
    const data =
        "ID: " +
        (query.id || "") +
        ", Product Title: " +
        (query.title || "") +
        ", Product Price: " +
        (query.price || "") +
        "\n";

    fs.appendFileSync(productsFile, data);
}

function saveBook(query) {
    const data =
        "ID: " +
        (query.id || "") +
        ", Book Title: " +
        (query.title || "") +
        ", Edition: " +
        (query.edition || "") +
        ", Year: " +
        (query.year || "") +
        ", Press: " +
        (query.press || "") +
        "\n";

    fs.appendFileSync(booksFile, data);
}

function saveChatMessage(message, senderIP) {
    const chatMessage =
        "[" +
        new Date().toLocaleString() +
        "] " +
        senderIP +
        ": " +
        message +
        "\n";

    fs.appendFileSync(chatFile, chatMessage);
}

function sendJSON(response, data) {
    response.writeHead(200, {
        "Content-Type": "application/json"
    });

    response.end(JSON.stringify(data, null, 2));
}

function sendText(response, statusCode, message) {
    response.writeHead(statusCode, {
        "Content-Type": "text/plain"
    });

    response.end(message);
}

function startServer() {
    const server = http.createServer(function(request, response) {
        try {
            const parsedURL = url.parse(request.url, true);

            const route = parsedURL.pathname;
            const query = parsedURL.query;

            const queryCount = Object.keys(query).length;

            addLog(request.url, queryCount);

            if (route === "/") {
                if (query.message) {
                    const senderIP = request.socket.remoteAddress;

                    saveChatMessage(
                        query.message,
                        senderIP
                    );

                    sendText(
                        response,
                        200,
                        "Message received successfully."
                    );

                    return;
                }

                sendText(
                    response,
                    200,
                    "Welcome to WAF Fall 2026 Task 2"
                );

                return;
            }

            if (route === "/users") {
                saveUser(query);

                sendText(
                    response,
                    200,
                    "User information saved successfully."
                );

                return;
            }

            if (route === "/products") {
                saveProduct(query);

                sendText(
                    response,
                    200,
                    "Product information saved successfully."
                );

                return;
            }

            if (route === "/books") {
                saveBook(query);

                sendText(
                    response,
                    200,
                    "Book information saved successfully."
                );

                return;
            }

            if (route === "/display") {
                const result = {
                    users: fs.readFileSync(usersFile, "utf8"),
                    products: fs.readFileSync(productsFile, "utf8"),
                    books: fs.readFileSync(booksFile, "utf8")
                };

                sendJSON(response, result);

                return;
            }

            if (route === "/api/employees/classA") {
                sendJSON(
                    response,
                    getEmployeesByClass("A")
                );

                return;
            }

            if (route === "/api/employees/classB") {
                sendJSON(
                    response,
                    getEmployeesByClass("B")
                );

                return;
            }

            if (route === "/api/employees/classC") {
                sendJSON(
                    response,
                    getEmployeesByClass("C")
                );

                return;
            }

            if (route === "/api/employees/classD") {
                sendJSON(
                    response,
                    getEmployeesByClass("D")
                );

                return;
            }

            if (route === "/api/employees/classE") {
                sendJSON(
                    response,
                    getEmployeesByClass("E")
                );

                return;
            }

            if (route === "/admin/delete-class-e") {
                const result = deleteClassEEmployees();

                sendJSON(response, {
                    success: result,
                    message: result
                        ? "Class E employees deleted."
                        : "Unable to delete Class E employees."
                });

                return;
            }

            if (route === "/admin/update-class-d") {
                const result = updateClassDEmployees();

                sendJSON(response, {
                    success: result,
                    message: result
                        ? "Class D employees updated."
                        : "Unable to update Class D employees."
                });

                return;
            }

            if (route === "/admin/insert-new-employees") {
                const result = insertNewEmployees();

                sendJSON(response, {
                    success: result,
                    message: result
                        ? "New employees inserted."
                        : "Unable to insert new employees."
                });

                return;
            }

            if (route === "/admin/class-c") {
                sendJSON(
                    response,
                    retrieveClassCEmployees()
                );

                return;
            }

            if (route === "/chat") {
                if (!query.message) {
                    sendText(
                        response,
                        400,
                        "Please provide a message."
                    );

                    return;
                }

                const senderIP = request.socket.remoteAddress;

                saveChatMessage(
                    query.message,
                    senderIP
                );

                sendText(
                    response,
                    200,
                    "Message received successfully."
                );

                return;
            }

            sendText(
                response,
                404,
                "404 - Route not found."
            );
        } catch (error) {
            console.log(
                "Server error:",
                error.message
            );

            sendText(
                response,
                500,
                "Internal Server Error"
            );
        }
    });

    server.listen(PORT, function() {
        console.log(
            "Server running at http://localhost:" + PORT
        );
    });
}

function showSystemInformation() {
    console.log("\nSystem Information");
    console.log("------------------");

    console.log(
        "System uptime:",
        os.uptime(),
        "seconds"
    );

    const file = path.parse(__filename);

    console.log("Root:", file.root);
    console.log("Directory:", file.dir);
    console.log("File name:", file.name);
    console.log("Extension:", file.ext);
    console.log("Complete file:", file.base);
}

function nameValidation(next) {
    prompt.start();

    prompt.get(
        [
            {
                name: "name",
                description: "Enter your name"
            }
        ],
        function(error, result) {
            if (error) {
                console.log("Input cancelled.");
                if (next) next();
                return;
            }

            const name = String(
                result.name || ""
            ).trim();

            if (name === "") {
                console.log(
                    chalk.white.bgRed(
                        " Name cannot be empty "
                    )
                );

                if (next) next();
                return;
            }

            if (!/^[A-Z]/.test(name)) {
                console.log(
                    chalk.white.bgRed(
                        " First letter must be capital "
                    )
                );

                if (next) next();
                return;
            }

            console.log(
                chalk.black.bgGreen(
                    " " + name + " "
                )
            );

            console.log(
                colors.green(
                    "Name entered successfully."
                )
            );

            if (next) next();
        }
    );
}

function emailAndIPValidation(next) {
    prompt.start();

    prompt.get(
        [
            {
                name: "email",
                description: "Enter your email"
            },
            {
                name: "ip",
                description: "Enter IPv4 address"
            }
        ],
        function(error, result) {
            if (error) {
                console.log("Input cancelled.");
                if (next) next();
                return;
            }

            const email = String(
                result.email || ""
            ).trim();

            const ip = String(
                result.ip || ""
            ).trim();

            if (!validator.isEmail(email)) {
                console.log(
                    chalk.white.bgRed(
                        " Invalid email address "
                    )
                );

                if (next) next();
                return;
            }

            if (!validator.isIP(ip, 4)) {
                console.log(
                    chalk.white.bgRed(
                        " Invalid IPv4 address "
                    )
                );

                if (next) next();
                return;
            }

            const resultType = authenticateIP(ip);

            if (resultType === "success") {
                console.log(
                    chalk.black.bgGreen(
                        " IP authentication successful "
                    )
                );
            }

            if (resultType === "blocked") {
                console.log(
                    chalk.white.bgRed(
                        " IP is blocked "
                    )
                );
            }

            if (resultType === "warning") {
                console.log(
                    chalk.hex("#FFA500").black(
                        " Your IP belongs to an authorized network. Contact the administrator. "
                    )
                );
            }

            if (resultType === "pending") {
                console.log(
                    chalk.white.bgRed(
                        " System is unable to authenticate the IP "
                    )
                );
            }

            if (next) next();
        }
    );
}

showSystemInformation();

nameValidation(function() {
    emailAndIPValidation(function() {
        startServer();
    });
});