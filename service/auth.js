const User = require("../models/user");

const sessionIdToUserMap = new Map();

function setUser(id, userOrId) {
  const userId =
    userOrId && userOrId._id ? String(userOrId._id) : String(userOrId);
  sessionIdToUserMap.set(id, userId);
}

async function getUser(id) {
  const userId = sessionIdToUserMap.get(id);
  if (!userId) return null;
  try {
    const user = await User.findById(userId).lean();
    return user;
  } catch (err) {
    return null;
  }
}

module.exports = {
  setUser,
  getUser,
};
