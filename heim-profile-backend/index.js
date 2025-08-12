const express = require("express");
const cors = require("cors");
require('dotenv').config();

const usersRouter = require("./routers/usersRouter");

const app = express();
app.use(express.json());
app.use(cors());

app.use("/users", usersRouter);

app.get("/", (req, res) => {
    res.status(200);
    res.send("Heim users API");
});

app.listen(process.env.PORT, function() {
    console.log("Heim's profile backend started on port 7000");
});