const express = require("express");
const router = express.Router();

const controller = require("./servers.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const { createServerSchema, changePowerStage } = require("./schema/server.schema")

router.get("/", authMiddleware, controller.getServers);
router.post("/", authMiddleware, validate(createServerSchema), controller.createServer);
router.post(
  "/:serverId/power",
  authMiddleware,
  validate(changePowerStage),
  controller.changePowerState
);

module.exports = router;
