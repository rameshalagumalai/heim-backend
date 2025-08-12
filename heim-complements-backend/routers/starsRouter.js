const { Router } = require("express");
const { addStar, removeStar, getStarsByWave } = require("../controllers/starsController");

const starsRouter = new Router();

starsRouter.route("/")
    .post(addStar)
    .delete(removeStar)

module.exports = starsRouter;  