const pool = require("../connection");
const { validateEmail, sendResponse } = require("../helpers");
const sendMail = require("../sendMail");

async function newRegisteringEmail(req, res) {
    try {
        var { email } = req.body;

        if (!email) {
            sendResponse(res, 200, "Insufficient data");
            return;
        }

        email = email.trim().toLowerCase();

        if (!validateEmail(email)) {
            sendResponse(res, 200, "Invalid email");
            return;
        }

        const checkEmailQuery = `SELECT email FROM user WHERE email = '${email}'`;
        pool.query(checkEmailQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (result[0]) {
                sendResponse(res, 200, "Email already in use");
                return;
            }

            const checkEmailExistenceQuery = `SELECT verified FROM registering_email WHERE email = '${email}'`;

            pool.query(checkEmailExistenceQuery, (err, result) => {
                if (err) {
                    sendResponse(res, 400, err.message);
                    return;
                }

                if (result[0]) {
                    if (result[0].verified) {
                        sendResponse(res, 200, "Email already verified");
                    } else {
                        sendResponse(res, 200, "Please wait for the given time before you request another code");
                    }
                    return;
                }

                const code = Math.floor(100000 + Math.random() * 900000);
                const newRegisteringEmailQuery = `INSERT INTO registering_email (email, code) VALUES('${email}', ${code})`;

                pool.query(newRegisteringEmailQuery, async (err) => {
                    if (err) {
                        sendResponse(res, 400, err.message);
                        return;
                    }

                    await sendMail(email, 'Verification code', `<p>Hello pal,<br>We're delighted that you're about to be a part of Heim. Just few steps from here on, enter the below given verification code in portal to proceed with the following steps.</p><center><p>Your email verification code</p><h1>${code}</h1></center><p>With regards,<br>Team Heim</p>`);
                    sendResponse(res, 200, "Email sent successfully");
                    setTimeout(async () => {
                        const deleteRegisteringEmailQuery = `DELETE FROM registering_email WHERE email = '${email}' AND NOT verified = 1`
                        await pool.query(deleteRegisteringEmailQuery);
                    }, 90000);
                });
            });
        });
    } catch (e) {
        sendResponse(res, 400, e.message);
    }
}

async function verifyCode(req, res) {
    try {
        var { code, email } = req.body;

        if (!code || !email) {
            sendResponse(res, 200, "Insufficient data");
            return;
        }

        code = code.trim();

        if (isNaN(code)) {
            sendResponse(res, 200, "Invalid verification code");
            return;
        }

        email = email.trim().toLowerCase();
        const getVerificationCodeQuery = `SELECT code FROM registering_email WHERE email = '${email}'`;

        pool.query(getVerificationCodeQuery, (err, result) => {
            if (err) {
                sendResponse(res, 400, err.message);
                return;
            }

            if (!result[0]) {
                sendResponse(res, 200, "Email doesn't exist");
                return;
            }

            const orgCode = result[0].code;
            if (code != orgCode) {
                sendResponse(res, 200, "Incorrect verification code");
                return;
            }

            const verifyEmailQuery = `UPDATE registering_email SET verified = 1 WHERE email = '${email}' AND verified != 1`;
            pool.query(verifyEmailQuery, (err) => {
                if (err) {
                    sendResponse(res, 400, err.message);
                    return;
                }

                sendResponse(res, 200, "Email verified successfully");
            })
        });
    } catch (e) {
        console.log(e.message);
        sendResponse(res, 400, e.message);
    }
}

module.exports = { newRegisteringEmail, verifyCode };