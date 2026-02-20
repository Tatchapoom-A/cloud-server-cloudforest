const db = require("../../store/memory-db");
const { signToken } = require("../../utils/jwt");

async function login(email, password) {
  if (!email || !password) {
    const err = new Error("Email and password required");
    err.status = 400;
    throw err;
  }

  const user = db.findUserByEmail(email);

  if (!user || user.password !== password) {
    const err = new Error("Invalid email or password");
    err.status = 401;
    throw err;
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  };
}

module.exports = {
  login,
};
