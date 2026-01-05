const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const csurf = require("csurf");
const dotenv = require("dotenv");
const { connectToMongoDB } = require("./connect");
const {
  restrictToLoggedinUserOnly,
  checkAuth,
  authorize,
} = require("./middlewares/auth");
const URL = require("./models/url");

const urlRoute = require("./routes/url");
const staticRoute = require("./routes/staticRouter");
const userRoute = require("./routes/user");

dotenv.config();

const app = express();

const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://nasir:Nation%4012@cluster0.fpsxg7r.mongodb.net/URL-SHORT";

connectToMongoDB(MONGO_URI).then(() => console.log("Mongodb connected"));

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "change_this_secret",
    store: MongoStore.create({ mongoUrl: MONGO_URI }),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

// CSRF protection
app.use(csurf());

// expose CSRF token to views
app.use((req, res, next) => {
  res.locals.csrfToken = req.csrfToken ? req.csrfToken() : "";
  next();
});

app.use("/url", urlRoute);
app.use("/user", userRoute);
app.use("/", checkAuth, staticRoute);

app.get("/url/:shortId", async (req, res) => {
  const shortId = req.params.shortId;
  const entry = await URL.findOneAndUpdate(
    {
      shortId,
    },
    {
      $push: {
        visitHistory: {
          timestamp: Date.now(),
        },
      },
    }
  );
  res.redirect(entry.redirectURL);
});

// Temporary route to check DB
app.get(
  "/admin/urls",
  restrictToLoggedinUserOnly,
  authorize("admin"),
  async (req, res) => {
    const urls = await URL.find({}).populate("createdBy");
    res.json(urls);
  }
);

const PORT = 8002;

app.listen(PORT, () => console.log(`Server Started at PORT:${PORT}`));
