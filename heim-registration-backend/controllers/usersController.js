const pool = require('../connection.js');
const { auth } = require('../firebase/firebase.js');

const { sendResponse, validateDate, checkAge, validateEmail, validatePassword, validateUserId } = require('../helpers');

async function addNewUser(req, res) {
    var { userId, name, email, dateOfBirth, password, confirmPassword } = req.body;

    if (!(userId && name && email && dateOfBirth && password && confirmPassword)) {
        sendResponse(res, 200, "Insufficient data");
        return;
    }

    userId = userId.trim().toLowerCase();

    if (!validateUserId(userId)) {
        sendResponse(res, 200, "Invalid user id, make sure that your user id contains only alphabets, numbers _ and .s, and they don't begin with a number");
        return;
    }

    email = email.trim().toLowerCase();

    if (!validateEmail(email)) {
        sendResponse(res, 200, "Invalid email");
        return;
    }

    dateOfBirth = dateOfBirth.trim();

    if (!validateDate(dateOfBirth)) {
        sendResponse(res, 200, "Invalid date");
        return;
    }

    if (!checkAge(dateOfBirth)) {
        sendResponse(res, 200, "You're young to enter Heim now, come back after you grow buddy");
        return;
    }

    password = Buffer.from(password, 'base64').toString();
    confirmPassword = Buffer.from(confirmPassword, 'base64').toString();


    if (!validatePassword(password)) {
        sendResponse(res, 200, "Enter a strong password, make sure that your password contains atleast 1 lowercase letter, 1 uppercase letter, 1 numerical value, 1 special character and it consists of 8 to 16 characters");
        return;
    }

    if (password !== confirmPassword) {
        sendResponse(res, 200, "Passwords don't match");
        return;
    }

    const checkEmailExistenceQuery = `SELECT verified FROM registering_email WHERE email = '${email}'`;
    pool.query(checkEmailExistenceQuery, (err, result) => {
        if (err) {
            sendResponse(res, 400, err.message);
            return;
        }

        if (!result[0]) {
            sendResponse(res, 200, "Email not registered");
            return;
        }

        if (!result[0].verified) {
            sendResponse(res, 200, "Email not verified");
            return;
        }

        const checkUserIdQuery = `SELECT app_user_id FROM user WHERE app_user_id = '${userId}'`;
        pool.query(checkUserIdQuery, async (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (result[0]) {
                sendResponse(res, 200, "User ID already taken");
                return;
            }

            await auth.createUser({
                email: email,
                password: password
            })
                .then((user) => {
                    name = name.trim();
                    const addUserQuery = `INSERT INTO user (id, app_user_id, name, email, date_of_birth) VALUES ('${user.uid}', '${userId}', '${name}', '${email}', '${dateOfBirth}')`;
                    pool.query(addUserQuery, (err) => {
                        if (err) {
                            sendResponse(res, 400, err.message);
                            return;
                        }
                        sendResponse(res, 200, "Account created successfully");

                        const deleteRegisteringEmailQuery = `DELETE FROM registering_email WHERE email = '${email}'`;
                        pool.query(deleteRegisteringEmailQuery);
                    });
                })
                .catch((err) => {
                    sendResponse(res, 200, err.message);
                })
        });
    });
}

module.exports = { addNewUser };