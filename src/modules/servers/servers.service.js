const db = require("../../store/memory-db");
const infra = require("../../infrastructure/infra-client");

async function getServersByUser(userId) {
  return db.findServersByUserId(userId);
}

async function provisionServer(userId, sku) {
  try {
    if (!sku) {
      const err = new Error("SKU is required");
      err.status = 400;
      throw err;
    }

    const availableSkus = await infra.getAvailableSkus();
    const targetSku = availableSkus.skus.find(item => item.sku === sku);
    if (!targetSku) {
      const err = new Error(`sku '${sku}' is not found`);
      err.status = 400;
      throw err;
    }

    const provisionResult = await infra.provisionServer(sku);
    const infraResourceId = provisionResult.id;

    const server = db.createServer({
      userId,
      sku,
      infraResourceId,
    });

    db.createActivityLog({
      userId,
      action: "SERVER_PROVISIONED",
      serverId: server.id,
      metadata: { sku, infraResourceId },
    });

    return server;
  } catch (error) {
    db.createActivityLog({
      userId,
      action: "SERVER_PROVISION_FAILED",
      metadata: {
        sku,
        reason: error.message,
      },
    });

    const infraError = new Error("Provision Server Failed");
    infraError.status = 503;
    infraError.retryable = true;

    throw infraError;
  }
}

async function changePowerState(userId, serverId, action) {

  try {
    if (!["on", "off"].includes(action)) {
      const err = new Error("Invalid power action");
      err.status = 400;
      throw err;
    }

    const server = db.findServerById(serverId);

    if (!server) {
      const err = new Error("Server not found");
      err.status = 404;
      throw err;
    }

    if (server.userId !== userId) {
      const err = new Error("Forbidden");
      err.status = 403;
      throw err;
    }

    await infra.changePowerState(server.infraResourceId, action);

    const updated = db.updateServerPowerState(serverId, action);

    db.createActivityLog({
      userId,
      action: `SERVER_POWER_${action.toUpperCase()}`,
      serverId,
      metadata: { infraResourceId: server.infraResourceId },
    });

    return updated;
  } catch (error) {
    db.createActivityLog({
      userId,
      action: "CHANGE_POWER_STATE_FAILED",
      metadata: {
        serverId,
        action,
        reason: error.message,
      },
    });

    const infraError = new Error("Change Power State Failed");
    infraError.status = 503;
    infraError.retryable = true;

    throw infraError;
  }

}

module.exports = {
  getServersByUser,
  provisionServer,
  changePowerState,
};
