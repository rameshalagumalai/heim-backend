const express = require("express");
const cors = require("cors");
require('dotenv').config();

const registeringEmailsRouter = require("./routers/resisteringEmailsRouter");
const usersRouter = require("./routers/usersRouter");
const notificationsRouter = require("./routers/notificationsRouter");

const app = express();
app.use(express.json());
app.use(cors());

app.use("/registering-emails", registeringEmailsRouter);
app.use("/users", usersRouter);
app.use("/notifications", notificationsRouter)

app.get("/", (req, res) => {
    res.status(200);
    res.send("Heim registration API");
});

app.listen(process.env.PORT, function() {
    console.log("Heim's registration backend started on port 5000");
});