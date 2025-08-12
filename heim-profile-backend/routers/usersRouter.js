const { Router } = require("express");
const { getUserById, editUser, getUsers } = require("../controllers/usersController");

const usersRouter = new Router();

usersRouter.route("/")
    .get(getUsers);

usersRouter.route("/:id")
    .get(getUserById)
    .patch(editUser);

module.exports = usersRouter;  