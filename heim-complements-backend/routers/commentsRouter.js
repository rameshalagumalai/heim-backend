const { Router } = require("express");
const { newComment, getCommentsByWave, deleteComment } = require("../controllers/commentsController");

const commentsRouter = new Router();

commentsRouter.route("/")
    .post(newComment)
    .get(getCommentsByWave);

commentsRouter.route("/:id")
    .delete(deleteComment);    

module.exports = commentsRouter;  