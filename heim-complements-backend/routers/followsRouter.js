const { Router } = require("express");
const { addFollow, removeFollow } = require("../controllers/followsController");

const followsRouter = new Router();

followsRouter.route("/")
    .post(addFollow)
    .delete(removeFollow);

module.exports = followsRouter;  