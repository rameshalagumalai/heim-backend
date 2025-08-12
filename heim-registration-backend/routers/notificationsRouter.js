const { Router } = require("express");
const { getNotificationsByUser } = require("../controllers/notificationsController");

const notificationsRouter = new Router();

notificationsRouter.route("/")
    .get(getNotificationsByUser);

module.exports = notificationsRouter;    