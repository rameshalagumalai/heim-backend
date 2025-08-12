const pool = require('../connection.js');

const { sendResponse, verifyIdToken } = require('../helpers');

async function addFollow(req, res) {
    try {
        const { user_token } = req.headers;
        const { following } = req.body;

        if (!(user_token && following)) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        if (uid === following) {
            sendResponse(res, 200, 'Cannot follow yourself');
            return;
        }

        const addFollowQuery = `INSERT INTO follow (follower, following) VALUES('${uid}', '${following}')`;
        pool.query(addFollowQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            sendResponse(res, 200, "Started following successfully");

            const addNotificationQuery = "INSERT INTO notification (from_user, to_user, type) VALUES(?, ?, 1)";
            pool.query(addNotificationQuery, [uid, following]);
        });

    } catch(err) {
        sendResponse(res, 400, err.messsage);
    }
}

async function removeFollow(req, res) {
    try {
        const { user_token } = req.headers;
        const { following } = req.query;

        if (!(user_token && following)) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        if (uid === following) {
            sendResponse(res, 200, 'Cannot unfollow yourself');
            return;
        }

        const removeFollowQuery = `DELETE FROM follow WHERE follower = '${uid}' AND following = '${following}'`;
        pool.query(removeFollowQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (result.affectedRows === 1) {
                sendResponse(res, 200, "Unfollowed successfully");
            } else {
                sendResponse(res, 200, "Invalid data");
            }
        });

    } catch(err) {
        sendResponse(res, 400, err.messsage);
    }
}

module.exports = { addFollow, removeFollow };