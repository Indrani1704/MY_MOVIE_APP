// app/controllers/supportController.js
const SupportMessage = require("../models/SupportMessage");

exports.showUserChat = async (req, res) => {
  try {
    if (!req.session?.user) return res.redirect("/auth/login");

    const user = req.session.user;

    const messages = await SupportMessage
      .find({ roomId: String(user._id) })
      .sort({ createdAt: 1 })
      .lean();

    res.render("support/chat", {
      user,
      messages
    });

  } catch (err) {
    console.error("showUserChat Error:", err);
    res.render("error", { error: err.message });
  }
};
