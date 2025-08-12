const pool = require('../connection.js');

const { sendResponse, sendResult, verifyIdToken, validateDate, checkAge, validateUserId } = require('../helpers');

async function getUsers(req, res) {
    try {
        const { user_token } = req.headers;
        const { searchKey, followersOf, followedBy, starred } = req.query;

        if (!user_token) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        var getUsersQuery = "SELECT id, app_user_id, name, verified, email, date_of_birth, intro, residence FROM user WHERE ";
        if (searchKey) {
            getUsersQuery += `(name LIKE '${searchKey}%' OR app_user_id LIKE '%${searchKey}%') AND NOT id = '${uid}'`
        } else if (followersOf) {
            getUsersQuery += `id IN (SELECT follower FROM follow WHERE following = '${followersOf}')`;
        } else if (followedBy) {
            getUsersQuery += `id IN (SELECT following FROM follow WHERE follower = '${followedBy}')`;
        } else if (starred) {
            getUsersQuery += `id IN (SELECT user_id FROM star WHERE star.object = ${starred})`
        } else {
            sendResponse(res, 200, 'Insufficient data');
        }

        pool.query(getUsersQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            sendResult(res, result);
        });

    } catch(err) {
        sendResponse(res, 400, err.messsage);
    }
}

async function getUserById(req, res) {
    try {
        const { user_token } = req.headers;
        const { id } = req.params;

        if (!user_token) {
            sendResponse(res, 200, "Insufficient data");
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        var getUserQuery = `SELECT id, app_user_id, name, verified, email, date_of_birth, intro, residence, (SELECT COUNT(*) FROM follow WHERE following = "${id}") AS followers, (SELECT COUNT(*) FROM follow WHERE follower = "${id}") AS following`;
        if (uid !== id) {
            getUserQuery += `, (SELECT COUNT(*) FROM follow WHERE follower = '${uid}' AND following = '${id}') AS am_following FROM user WHERE id = '${id}'`;
        } else {
            getUserQuery += ` FROM user WHERE id = '${id}'`;
        }
        pool.query(getUserQuery, async (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (!result[0]) {
                sendResponse(res, 200, "User not found");
                return;
            }

            sendResult(res, result[0]);
        });
    } catch (err) {
        sendResponse(res, 400, err.message);
    }
}

async function editUser(req, res) {
    try {
        const { user_token } = req.headers;
        var { name, appUserId, intro, dateOfBirth, residence } = req.body;
        const id = req.params.id;

        if (!(user_token && name && appUserId && typeof (intro) === "string" && dateOfBirth && typeof (residence) === "string")) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        dateOfBirth = dateOfBirth.trim();
        if (!validateDate(dateOfBirth)) {
            sendResponse(res, 200, "Invalid date");
            return;
        }

        if (!checkAge(dateOfBirth)) {
            sendResponse(res, 200, "Age younger than the Heim's qualifying criteria");
            return;
        }

        appUserId = appUserId.trim().toLowerCase();
        if (!validateUserId(appUserId)) {
            sendResponse(res, 200, "Invalid user id, make sure that your user id contains only alphabets, numbers _ and .s, and they don't begin with a number");
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        if (uid !== id) {
            sendResponse(res, 200, 'Access denied');
            return;
        }

        const checkUserIdQuery = `SELECT app_user_id FROM user WHERE app_user_id = '${appUserId}' AND NOT id = '${uid}'`;
        pool.query(checkUserIdQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (result[0]) {
                sendResponse(res, 200, "User ID already taken");
                return;
            }

            name = name.trim();
            const updateUserQuery = `UPDATE user SET name = '${name}', app_user_id = '${appUserId}', date_of_birth = '${dateOfBirth}', intro = "${intro}", residence = '${residence}' WHERE id = '${uid}'`;
            pool.query(updateUserQuery, (err) => {
                if (err) {
                    sendResponse(res, 400, err.message);
                    return;
                }
                sendResponse(res, 200, "Profile updated successfully");
            });
        });
    } catch (err) {
        sendResponse(res, 400, err.message);
    }
}

module.exports = { getUsers, getUserById, editUser };