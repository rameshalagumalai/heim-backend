const { Router } = require("express");
const { addNewUser } = require("../controllers/usersController");

const usersRouter = new Router();

usersRouter.route("/")
    .post(addNewUser);

module.exports = usersRouter;    