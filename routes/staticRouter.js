const express = require("express");
const URL = require("../models/url");

const router = express.Router();

router.get("/", async (req, res) => {
  if (!req.user) return res.redirect("/login");

  // Admins see everything; users see only their own URLs
  let urls;
  if (req.user.role === "admin") {
    urls = await URL.find({}).populate("createdBy");
  } else {
    urls = await URL.find({ createdBy: req.user._id });
  }

  return res.render("home", {
    urls,
    user: req.user,
  });
});

router.get("/signup", (req, res) => {
  return res.render("signup");
});

router.get("/login", (req, res) => {
  return res.render("login");
});

module.exports = router;
