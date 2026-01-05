const express = require("express");
const {
  handleGenerateNewShortURL,
  handleGetAnalytics,
} = require("../controllers/url");

const rateLimit = require("express-rate-limit");
const { body, validationResult } = require("express-validator");
const router = express.Router();

const createLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const {
  restrictToLoggedinUserOnly,
  authorize,
} = require("../middlewares/auth");

// Any logged-in user can generate short URLs
// limit create requests
router.post(
  "/",
  restrictToLoggedinUserOnly,
  createLimiter,
  body("url")
    .isURL({ require_protocol: true, protocols: ["http", "https"] })
    .withMessage("Invalid URL"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    next();
  },
  handleGenerateNewShortURL
);

// Only authenticated admins can access analytics
router.get(
  "/analytics/:shortId",
  restrictToLoggedinUserOnly,
  authorize("admin"),
  handleGetAnalytics
);

module.exports = router;
