const pool = require('../connection.js');

const { sendResponse, verifyIdToken, sendResult } = require('../helpers');

async function getNotificationsByUser(req, res) {
    try {
        const { user_token } = req.headers;

        if (!user_token) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        const getNotificationsQuery = `SELECT user.name, notification.from_user, notification.instance, notification.type, notification.wave, viewed FROM notification INNER JOIN user ON notification.from_user = user.id WHERE notification.to_user = "${uid}" ORDER BY notification.instance`;
        pool.query(getNotificationsQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            sendResult(res, result);

            const markViewedQuery = `UPDATE notification SET viewed = TRUE WHERE to_user = "${uid}"`;
            pool.query(markViewedQuery);
        });

    } catch(err) {
        sendResponse(res, 400, err.messsage);
    }
}

module.exports = { getNotificationsByUser }