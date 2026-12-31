const fs = require("fs");

const data = JSON.parse(fs.readFileSync("sample-data.json", "utf8"));

fs.writeFileSync("com.txt", "");
fs.writeFileSync("gov.txt", "");
fs.writeFileSync("edu.txt", "");
fs.writeFileSync("uk.txt", "");

for (let i = 0; i < data.length; i++) {

    let record = data[i];
    let email = record.email;

    if (email.endsWith(".com")) {
        fs.appendFileSync("com.txt", JSON.stringify(record) + "\n");
    }

    else if (email.endsWith(".edu")) {
        fs.appendFileSync("edu.txt", JSON.stringify(record) + "\n");
    }

    else if (email.endsWith(".org")) {
        fs.appendFileSync("gov.txt", JSON.stringify(record) + "\n");
    }

    else if (email.endsWith(".uk")) {
        fs.appendFileSync("uk.txt", JSON.stringify(record) + "\n");
    }
}

console.log("Separated successfully.");