const { Router } = require("express");
const { newRegisteringEmail, verifyCode } = require("../controllers/registeringEmailsController");

const registeringEmailsRouter = Router();

registeringEmailsRouter.route("/")
    .post(newRegisteringEmail)
    .put(verifyCode);

module.exports = registeringEmailsRouter;