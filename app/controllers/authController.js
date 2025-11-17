const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Role = require("../models/Role");
const nodemailer = require("nodemailer");

// ===========================
// 📧 Mail Transporter Setup
// ===========================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ===========================
// 🧾 Show Pages
// ===========================
exports.showSignup = (req, res) => res.render("auth/signup");
exports.showLogin = (req, res) => res.render("auth/login");

// ===========================
// 🧩 Register User
// ===========================
exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ success: false, message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    let userRole = await Role.findOne({ name: role || "User" });
    if (!userRole) userRole = await Role.create({ name: role || "User" });

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: userRole._id,
    });

    // Generate verification token
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });
    const verificationUrl = `${req.protocol}://${req.get("host")}/auth/verify/${token}`;

    // 🌟 Professional HTML Mail
    const mailHTML = `
      <div style="font-family:'Poppins',sans-serif;padding:20px;text-align:center;">
        <h2 style="color:#e50914;">Verify Your Email</h2>
        <p>Hello <b>${newUser.name}</b>,</p>
        <p>Thank you for joining <b>BingEzy</b> 🎬</p>
        <p>Click below to verify your email:</p>
        <a href="${verificationUrl}" style="background:#e50914;color:#fff;padding:10px 25px;border-radius:6px;text-decoration:none;font-weight:600;">Verify Email</a>
        <p style="margin-top:20px;font-size:0.9rem;color:#555;">If you didn’t sign up, please ignore this message.</p>
      </div>
    `;

    await transporter.sendMail({
      from: `"BingEzy" <${process.env.EMAIL_USER}>`,
      to: newUser.email,
      subject: "Verify Your Email",
      html: mailHTML,
    });

    // ✅ Respond to AJAX request
    res.status(200).json({ success: true, message: "Check your email for verification" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===========================
// 🧾 Verify Email
// ===========================
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) return res.render("error", { error: "User not found" });
    if (user.isVerified)
      return res.render("auth/login", { message: "Already verified. Please login." });

    user.isVerified = true;
    await user.save();

    res.render("auth/verify", { success: true });
  } catch (err) {
    console.error(err);
    res.render("auth/verify", { success: false });
  }
};

exports.login = async (req, res) => {
  try {
   

    const { email, password } = req.body;

    if (!email || !password) {
     

      const msg = { success: false, message: "All fields are required" };
      if (req.xhr || req.headers.accept?.includes("application/json"))
        return res.status(400).json(msg);

      return res.status(400).render("auth/login", msg);
    }

    const user = await User.findOne({ email }).populate("role");
    

    if (!user) {
      const msg = { success: false, message: "User not found" };
      if (req.xhr || req.headers.accept?.includes("application/json"))
        return res.status(400).json(msg);

      return res.status(400).render("auth/login", msg);
    }

    const match = await bcrypt.compare(password, user.password);
    

    if (!match) {
      const msg = { success: false, message: "Invalid password" };
      if (req.xhr || req.headers.accept?.includes("application/json"))
        return res.status(400).json(msg);

      return res.status(400).render("auth/login", msg);
    }

    if (!user.isVerified) {
      const msg = {
        success: false,
        message: "Email not verified. Please check your inbox.",
      };
      if (req.xhr || req.headers.accept?.includes("application/json"))
        return res.status(400).json(msg);

      return res.status(400).render("auth/login", msg);
    }

    // ⭐ STORE SESSION
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role.name,
    };

    

    req.session.save(() => {
      // Popup login (fetch)
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        
        return res.json({
          success: true,
          message: "Login successful",
          redirect: "/",
        });
      }

      // Normal login
    
      return res.redirect("/");
    });

  } catch (err) {
    console.error("❌ LOGIN ERROR STACK:", err);
    
    const msg = { success: false, message: "Server error. Try again later." };
    if (req.xhr || req.headers.accept?.includes("application/json"))
      return res.status(500).json(msg);

    return res.status(500).render("auth/login", msg);
  }
};


// ===========================
// 🚪 Logout (FINAL VERSION)
// ===========================
exports.logout = (req, res) => {
  console.log("🔴 LOGOUT ROUTE HIT");

  req.session.destroy((err) => {
    if (err) {
      console.error("❌ Logout error:", err);
      // fallback – don't crash the app
      return res.redirect("/");
    }

    // Important: clear session cookie
    res.clearCookie("connect.sid", { path: "/" });

    console.log("🟢 SESSION DESTROYED, COOKIE CLEARED");
    return res.redirect("/");
  });
};


