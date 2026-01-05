const shortid = require("shortid");
const URL = require("../models/url");

async function handleGenerateNewShortURL(req, res) {
  const body = req.body;
  if (!body.url) return res.status(400).json({ error: "url is required" });
  const shortID = shortid();

  console.log("User creating URL:", req.user); // Debug log

  const urlData = {
    shortId: shortID,
    redirectURL: body.url,
    visitHistory: [],
  };

  if (req.user) {
    urlData.createdBy = req.user._id;
  }

  await URL.create(urlData);

  // Fetch URLs to render the home page with proper context (so `user` is available in the view)
  let urls = [];
  if (req.user && req.user.role === "admin") {
    urls = await URL.find({}).populate("createdBy");
  } else if (req.user) {
    urls = await URL.find({ createdBy: req.user._id });
  }

  return res.render("home", {
    id: shortID,
    urls,
    user: req.user,
  });
}

async function handleGetAnalytics(req, res) {
  // Only admins can fetch analytics — middleware should already enforce this, but double-check
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json({ error: "Forbidden: only admins can view analytics" });
  }

  const shortId = req.params.shortId;
  const result = await URL.findOne({ shortId });
  if (!result) return res.status(404).json({ error: "Not found" });
  return res.json({
    totalClicks: result.visitHistory.length,
    analytics: result.visitHistory,
  });
}

module.exports = {
  handleGenerateNewShortURL,
  handleGetAnalytics,
};
