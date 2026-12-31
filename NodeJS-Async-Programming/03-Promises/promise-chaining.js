function register() {
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log("register function executed");
            resolve();
        }, 2500);
    });
}

function sendWelcomeMessage() {
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log("sendWelcomeMessage function executed");
            resolve();
        }, 3000);
    });
}

function login() {
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log("login function executed");
            resolve();
        }, 2000);
    });
}

function fetchProfile() {
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log("fetchProfile function executed");
            resolve();
        }, 4000);
    });
}

function updateStatus() {
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log("updateStatus function executed");
            resolve();
        }, 1500);
    });
}

function logout() {
    return new Promise(function (resolve) {
        setTimeout(function () {
            console.log("logout function executed");
            resolve();
        }, 3500);
    });
}

register()
    .then(function () {
        return sendWelcomeMessage();
    })
    .then(function () {
        return login();
    })
    .then(function () {
        return fetchProfile();
    })
    .then(function () {
        return updateStatus();
    })
    .then(function () {
        return logout();
    })
    .then(function () {
        console.log("All finished!");
    });