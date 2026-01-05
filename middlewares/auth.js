const User = require("../models/user");

async function restrictToLoggedinUserOnly(req, res, next) {
  const userId = req.session?.userId;

  if (!userId) return res.redirect("/login");
  const user = await User.findById(userId).lean();

  if (!user) return res.redirect("/login");

  req.user = user;
  next();
}

async function checkAuth(req, res, next) {
  const userId = req.session?.userId;

  if (!userId) {
    req.user = null;
    return next();
  }

  const user = await User.findById(userId).lean();
  req.user = user;
  next();
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    const user = req.user;

    if (!user) return res.status(401).send("Not authenticated");

    if (allowedRoles.length === 0) return next();

    if (!allowedRoles.includes(user.role))
      return res.status(403).send("Forbidden: insufficient role");

    next();
  };
}

module.exports = {
  restrictToLoggedinUserOnly,
  checkAuth,
  authorize,
};
