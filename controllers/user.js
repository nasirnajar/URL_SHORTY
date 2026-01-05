const bcrypt = require("bcryptjs");
const User = require("../models/user");

async function handleUserSignup(req, res) {
  try {
    const { name, email, password } = req.body;

    // check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("signup", {
        error: "User already exists",
      });
    }

    const hashed = await bcrypt.hash(password, 10);
    await User.create({
      name,
      email,
      password: hashed,
      role: "user",
    });

    return res.redirect("/");
  } catch (err) {
    console.error("Signup Error:", err);
    return res.status(500).send("Signup failed");
  }
}

async function handleUserLogin(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.render("login", {
        error: "Invalid Username or Password",
      });
    }

    // First try bcrypt (hashed passwords)
    const match = await bcrypt.compare(password, user.password);
    if (match) {
      req.session.userId = String(user._id);
      return res.redirect("/");
    }

    // Fallback: some existing users may have plaintext passwords stored.
    // If plaintext matches, re-hash and update the DB, then allow login.
    if (password === user.password) {
      try {
        const hashed = await bcrypt.hash(password, 10);
        await User.findByIdAndUpdate(user._id, { password: hashed });
        req.session.userId = String(user._id);
        return res.redirect("/");
      } catch (err) {
        console.error("Error rehashing legacy password:", err);
        // allow login fail-through
      }
    }

    return res.render("login", {
      error: "Invalid Username or Password",
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).send("Login failed");
  }
}

async function handleListUsers(req, res) {
  try {
    const users = await User.find({}).lean();
    return res.render("admin-users", { users });
  } catch (err) {
    console.error("List Users Error:", err);
    return res.status(500).send("Failed to list users");
  }
}

async function handleChangeUserRole(req, res) {
  try {
    const { userId, role } = req.body;
    if (!userId || !role)
      return res.status(400).send("userId and role required");

    if (!["user", "admin"].includes(role))
      return res.status(400).send("invalid role");

    await User.findByIdAndUpdate(userId, { role });

    // Log admin action
    const adminId = req.session?.userId || "unknown";
    console.log(
      `Admin ${adminId} changed role of ${userId} to ${role} (ip=${req.ip})`
    );

    return res.redirect("/user/admin");
  } catch (err) {
    console.error("Change Role Error:", err);
    return res.status(500).send("Failed to change role");
  }
}

module.exports = {
  handleUserSignup,
  handleUserLogin,
  handleListUsers,
  handleChangeUserRole,
};
