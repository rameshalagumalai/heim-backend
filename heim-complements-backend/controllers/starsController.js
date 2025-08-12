const pool = require('../connection.js');

const { sendResponse, verifyIdToken } = require('../helpers');

async function addStar(req, res) {
    try {
        const { user_token } = req.headers;
        const { object } = req.body;

        if (!(user_token && object)) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        const addStarQuery = `INSERT INTO star (user_id, object) VALUES('${uid}', ${object})`;
        pool.query(addStarQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }
            sendResponse(res, 200, "Starred successfully");

            const getWaveUserIdQuery = `SELECT user_id FROM wave WHERE id = ${object}`;
            pool.query(getWaveUserIdQuery, (err, result) => {
                if (!err) {
                    const toUser = result[0].user_id;
                    if (uid !== toUser) {
                        const addNotificationQuery = "INSERT INTO notification (from_user, to_user, type, wave) VALUES(?, ?, 2, ?)";
                        pool.query(addNotificationQuery, [uid, toUser, object]);
                    }
                }
            });
        });

    } catch(err) {
        console.log(err);
        sendResponse(res, 400, err.message);
    }
}

async function removeStar(req, res) {
    try {
        const { user_token } = req.headers;
        const { object } = req.query;

        if (!(user_token && object)) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        const removeStarQuery = `DELETE FROM star WHERE user_id = '${uid}' AND object = '${object}'`;
        pool.query(removeStarQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (result.affectedRows === 1) {
                sendResponse(res, 200, "Unstarred successfully");
            } else {
                sendResponse(res, 200, "Invalid data");
            }
        });

    } catch(err) {
        sendResponse(res, 400, err.messsage);
    }
}

module.exports = { addStar, removeStar };