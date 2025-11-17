// ===============================
// 🔐 Auth Middleware (JWT or Session Compatible)
// ===============================
const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.isAuthenticated = async (req, res, next) => {
  try {
    // ✅ Support both session and JWT
    let token = null;

    if (req.session?.user) {
      req.user = req.session.user;
      return next();
    }

    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      req.flash?.("error", "Please log in to continue.");
      return res.redirect("/login");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.redirect("/login");

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth Error:", err);
    res.redirect("/login");
  }
};

exports.isAdmin = async (req, res, next) => {
  try {
    const user = req.user || (req.session && req.session.user);
    if (!user) return res.redirect("/login");

    const dbUser = await User.findById(user._id).populate("role");
    if (!dbUser || dbUser.role?.name !== "Admin") {
      return res.status(403).render("error", { error: "Access denied. Admins only." });
    }
    next();
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
