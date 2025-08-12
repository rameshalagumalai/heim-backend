const express = require("express");
const cors = require("cors");
require('dotenv').config();

const followsRouter = require("./routers/followsRouter");
const starsRouter = require("./routers/starsRouter");
const commentsRouter = require("./routers/commentsRouter");

const app = express();
app.use(express.json());
app.use(cors());

app.use("/follows", followsRouter);
app.use("/stars", starsRouter);
app.use("/comments", commentsRouter);

app.get("/", (req, res) => {
    res.status(200);
    res.send("Heim complements API");
});

app.listen(process.env.PORT, function() {
    console.log("Heim's complements backend started on port 11000");
});