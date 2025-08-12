const express = require("express");
const cors = require("cors");
require('dotenv').config();

const wavesRouter = require("./routers/wavesRouter");

const app = express();
app.use(express.json());
app.use(cors());

app.use("/waves", wavesRouter);

app.get("/", (req, res) => {
    res.status(200);
    res.send("Heim waves API");
});

app.listen(process.env.PORT, function() {
    console.log("Heim's waves backend started on port 9000");
});