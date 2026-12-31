function register() {
    console.log("Register function executed");
}

function sendWelcomeMessage() {
    console.log("sendWelcomeMessage function executed");
}

function login() {
    console.log("login function executed");
}

function fetchProfile() {
    console.log("fetchProfile function executed");
}

function updateStatus() {
    console.log("updateStatus function executed");
}

function logout() {
    console.log("logout function executed");
}

setTimeout(register, 2500);
setTimeout(sendWelcomeMessage, 3000);
setTimeout(login, 2000);
setTimeout(fetchProfile, 4000);
setTimeout(updateStatus, 1500);
setTimeout(logout, 3500);

console.log("All finished!");