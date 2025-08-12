const { auth } = require("./firebase/firebase.js");

function validateEmail (email) {
    return (email.match(/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/));
}

function validateDate (date) {
    return (date.match(/^\d{4}[\/\-](0?[1-9]|1[012])[\/\-](0?[1-9]|[12][0-9]|3[01])$/));
}

function validatePassword (password) {
    return (password.match(/^(?!.*\s)(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[~`!@#$%^&*()--+={}\[\]|\\:;"'<>,.?/_₹]).{8,16}$/));
}

function validateUserId (userId) {
    return (userId.match(/^[^0-9](?!.*\.\.)(?!.*\.$)[^\W][\w.]{0,29}$/))
}

function checkAge (date) {
    if (new Date().getFullYear() - parseInt(date.substring(0, 5)) >= 18) {
        return true;
    }
    return false;
}

function sendResponse(res, code, message) {
    res.status(code);
    res.send({
        message
    });
}

function sendResult(res, result) {
    res.status(200);
    res.send(result);
}

async function verifyIdToken(token) {
    var uid;

    await auth.verifyIdToken(token)
        .then((decodedToken) => {
            uid = decodedToken.uid;
        })
        .catch((err) => {
            uid = -1;
        });

    return uid;    
}

module.exports = { validateEmail, validateDate, validatePassword, validateUserId, checkAge, sendResponse, sendResult, verifyIdToken };