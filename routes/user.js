const express = require("express");
const {
  handleUserSignup,
  handleUserLogin,
  handleListUsers,
  handleChangeUserRole,
} = require("../controllers/user");
const {
  restrictToLoggedinUserOnly,
  authorize,
} = require("../middlewares/auth");

const rateLimit = require("express-rate-limit");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/", handleUserSignup);
router.post("/login", loginLimiter, handleUserLogin);

// Admin user management
router.get(
  "/admin",
  restrictToLoggedinUserOnly,
  authorize("admin"),
  handleListUsers
);
router.post(
  "/admin/role",
  restrictToLoggedinUserOnly,
  authorize("admin"),
  handleChangeUserRole
);

module.exports = router;
