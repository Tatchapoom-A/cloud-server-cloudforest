const service = require("./servers.service");

async function getServers(req, res, next) {
  try {
    const userId = req.user.userId;
    const servers = await service.getServersByUser(userId);

    res.json(servers);
  } catch (err) {
    next(err);
  }
}

async function createServer(req, res, next) {
  try {
    const userId = req.user.userId;
    const { sku } = req.body;

    const result = await service.provisionServer(userId, sku);

    res.json({
      success: true,
      state: result.infraResourceId,
    });
  } catch (err) {
    next(err);
  }
}

async function changePowerState(req, res, next) {
  try {
    const userId = req.user.userId;
    const { serverId } = req.params;
    const { action } = req.body;

    const result = await service.changePowerState(
      userId,
      serverId,
      action
    );

    res.json({
      success: true,
      state: result.powerState,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getServers,
  createServer,
  changePowerState,
};
