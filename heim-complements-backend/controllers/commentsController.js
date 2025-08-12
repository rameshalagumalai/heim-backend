const pool = require('../connection.js');

const { sendResponse, verifyIdToken, sendResult } = require('../helpers');

async function newComment(req, res) {
    try {
        const { user_token } = req.headers;
        var { content, waveId } = req.body;

        if (!(user_token && content && waveId)) {
            sendResponse(res, 200, 'Insufficient data');
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        content = content.trim();
        const newCommentQuery = `INSERT INTO comment (user_id, wave_id, content) VALUES('${uid}', ${waveId}, "${content}")`;
        pool.query(newCommentQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }
            
            sendResult(res, { message: "Comment added successfully", id: result.insertId })

            const getWaveUserIdQuery = `SELECT user_id FROM wave WHERE id = ${waveId}`;
            pool.query(getWaveUserIdQuery, (err, result) => {
                if (!err) {
                    const toUser = result[0].user_id;
                    if (uid !== toUser) {
                        const addNotificationQuery = "INSERT INTO notification (from_user, to_user, type, wave) VALUES(?, ?, 3, ?)";
                        pool.query(addNotificationQuery, [uid, toUser, waveId]);
                    }
                }
            });
        });
    } catch (e) {
        sendResponse(res, 400, e.message);
    }
}

async function getCommentsByWave(req, res) {
    try {
        const { user_token } = req.headers;
        const { waveId } = req.query;

        if (!(user_token && waveId)) {
            sendResponse(res, 200, "Insufficient data");
            return;
        }

        const uid = await verifyIdToken(user_token);
        if (uid === -1) {
            sendResponse(res, 200, 'Unauthorized');
            return;
        }

        if (isNaN(waveId)) {
            sendResponse(res, 200, "Invalid wave ID");
            return;
        }
        const getCommentsQuery = `SELECT comment.id, comment.user_id, user.name, user.verified, user.app_user_id, comment.content, comment.instance FROM comment INNER JOIN user ON comment.user_id = user.id WHERE comment.wave_id = ${waveId} ORDER BY comment.instance`;
        pool.query(getCommentsQuery, (err, result) => {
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

async function deleteComment(req, res) {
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

        const deleteCommentQuery = `DELETE comment FROM comment INNER JOIN wave ON comment.wave_id = wave.id WHERE comment.id = ${id} AND (wave.user_id = "${uid}" OR comment.user_id = "${uid}")`;
        pool.query(deleteCommentQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (result.affectedRows === 1) {
                sendResponse(res, 200, "Comment deleted");
            } else {
                sendResponse(res, 200, "Comment not deleted or access denied");
            }
        });
    } catch (err) {
        sendResponse(res, 400, err.message);
    }
}

module.exports = { newComment, getCommentsByWave, deleteComment };