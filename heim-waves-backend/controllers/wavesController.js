const pool = require("../connection");
const { sendResponse, verifyIdToken, sendResult } = require("../helpers");

async function newWave(req, res) {
    try {
        const { user_token } = req.headers;
        var { content } = req.body;

        if (!(user_token && content)) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        content = content.trim();
        const newWaveQuery = "INSERT INTO wave (content, user_id) VALUES(?, ?)";
        pool.query(newWaveQuery, [content, uid], (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            sendResponse(res, 200, "Wave added successfully");
        });
    } catch (e) {
        sendResponse(res, 400, e.message);
    }
}

async function getWaves(req, res) {
    try {
        const { user_token } = req.headers;
        const { userId, followedBy, tag } = req.query;

        if (!user_token) {
            sendResponse(res, 200, "Insufficient data");
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        var getWavesQuery = `SELECT wave.id, user.id as user_id, user.name, user.verified, user.app_user_id, wave.content, wave.instance, (SELECT COUNT(*) FROM star WHERE object = wave.id) AS stars, (SELECT COUNT(*) FROM comment WHERE wave_id = wave.id) AS comments_count, (SELECT COUNT(*) FROM star WHERE user_id = '${uid}' AND object = wave.id) AS starred FROM wave INNER JOIN user ON wave.user_id = user.id WHERE wave.`;
        if (userId) {
            getWavesQuery += `user_id = '${userId}' ORDER BY wave.instance`;
        } else if (followedBy) {
            getWavesQuery += `user_id  IN (SELECT following FROM follow WHERE follower = '${followedBy}') ORDER BY wave.instance`
        } else if (tag) {
            getWavesQuery += ` content LIKE "%\\n#${tag}" OR wave.content LIKE "%\\n#${tag}\\n%" OR wave.content LIKE "% #${tag}" OR wave.content LIKE "% #${tag} %" OR wave.content LIKE "#${tag} %" OR wave.content LIKE "#${tag}\\n%" OR wave.content LIKE "% #${tag}\\n%" OR wave.content LIKE "%\\n#${tag} %" OR wave.content LIKE "#${tag}" ORDER BY wave.instance`;
        } else {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        pool.query(getWavesQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            sendResult(res, result);
        });
    } catch (err) {
        sendResponse(res, 400, err.message);
    }
}

async function getWaveById(req, res) {
    try {
        const { user_token } = req.headers;
        const { id } = req.params;

        if (!user_token) {
            sendResponse(res, 200, "Insufficient data");
            return;
        }

        if (isNaN(id))  {
            sendResponse(res, 200, "Invalid wave ID");
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        const getWaveQuery = `SELECT wave.id, user.id as user_id, user.name, user.verified, user.app_user_id, wave.content, wave.instance, (SELECT COUNT(*) FROM star WHERE object = wave.id) AS stars, (SELECT COUNT(*) FROM comment WHERE wave_id = wave.id) AS comments_count, (SELECT COUNT(*) FROM star WHERE user_id = '${uid}' AND object = wave.id) AS starred FROM wave INNER JOIN user ON wave.user_id = user.id WHERE wave.id = ${id}`;

        pool.query(getWaveQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (!result[0]) {
                sendResponse(res, 200, "Wave not found");
                return;
            }

            sendResult(res, result[0]);
        });
    } catch (err) {
        sendResponse(res, 400, err.message);
    }
}

async function deleteWave(req, res) {
    try {
        const { user_token } = req.headers;
        const { id } = req.params;

        if (!user_token) {
            sendResponse(res, 200, "Insufficient data");
            return;
        }

        if (isNaN(id))  {
            sendResponse(res, 200, "Invalid wave ID");
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        const deleteNotificationsQuery = `DELETE notification FROM notification INNER JOIN wave ON notification.wave = ${id} WHERE wave.user_id = "${uid}"`;
        pool.query(deleteNotificationsQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            const deleteCommentsQuery = `DELETE comment FROM comment INNER JOIN wave ON comment.wave_id = ${id} WHERE wave.user_id = "${uid}"`;
            pool.query(deleteCommentsQuery);

            const deleteStarsQuery = `DELETE star FROM star INNER JOIN wave ON star.object = ${id} WHERE wave.user_id = "${uid}"`;
            pool.query(deleteStarsQuery);


            const deleteWaveQuery = `DELETE FROM wave WHERE id = ${id} AND user_id = "${uid}"`;

            pool.query(deleteWaveQuery, (err, result) => {
                if (err) {
                    sendResponse(res, 400, err.message);
                    return;
                }

                if (result.affectedRows === 1) {
                    sendResponse(res, 200, "Wave deleted");
                } else {
                    sendResponse(res, 200, "Wave not deleted or access denied");
                }
            });
        });
    } catch (err) {
        sendResponse(res, 400, err.message);
    }
}

module.exports = { newWave, getWaves, getWaveById, deleteWave };