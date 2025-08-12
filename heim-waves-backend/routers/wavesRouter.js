const { Router } = require("express");
const { newWave, getWaves, getWaveById, deleteWave } = require("../controllers/wavesController");

const wavesRouter = Router();

wavesRouter.route("/")
    .post(newWave)
    .get(getWaves);

wavesRouter.route("/:id")
    .get(getWaveById)
    .delete(deleteWave);  

module.exports = wavesRouter;