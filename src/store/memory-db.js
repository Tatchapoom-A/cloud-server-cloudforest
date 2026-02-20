const { v4: uuidv4 } = require("uuid");

const users = [
  {
    id: "123123123",
    email: "john.smith@gmail.com",
    password: "not-so-secure-password",
  },
];

function findUserByEmail(email) {
  return users.find((u) => u.email === email);
}

const servers = [];

function createServer({ userId, sku, infraResourceId }) {
  const server = {
    id: uuidv4(),
    userId,
    sku,
    powerState: "off",
    infraResourceId,
    createdAt: new Date(),
  };

  servers.push(server);
  return server;
}

function findServerById(id) {
  return servers.find((s) => s.id === id);
}

function findServersByUserId(userId) {
  return servers.filter((s) => s.userId === userId);
}

function updateServerPowerState(id, state) {
  const server = findServerById(id);
  if (!server) return null;

  server.powerState = state;
  return server;
}

const activityLogs = [];

function createActivityLog({
  userId,
  action,
  serverId = null,
  metadata = {},
}) {
  const log = {
    id: uuidv4(),
    userId,
    action,
    serverId,
    metadata,
    createdAt: new Date(),
  };

  activityLogs.push(log);
  return log;
}

function getActivityLogs() {
  return activityLogs;
}


module.exports = {
  users,
  servers,
  activityLogs,
  findUserByEmail,
  createServer,
  findServerById,
  findServersByUserId,
  updateServerPowerState,
  createActivityLog,
  getActivityLogs,
};
