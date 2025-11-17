// app/controllers/admin/supportController.js

const SupportMessage = require("../../models/SupportMessage");
const User = require("../../models/User"); // ⭐ Needed for showing real user data in room view

/**
 * ADMIN SUPPORT DASHBOARD
 * Shows list of online active rooms
 */
exports.showAdminPanel = async (req, res) => {
  try {
    const io = req.app.get("io");
    const onlineUsers = io.onlineUsers || new Map();

    const rooms = Array.from(onlineUsers.entries()).map(([roomId, info]) => ({
      roomId,
      name: info.name || "User",
      email: info.email || "N/A",
      lastSeen: info.lastSeen
    }));

    res.render("admin/supportPanel", { rooms });

  } catch (err) {
    console.log("AdminPanel Error:", err);
    res.render("error", { error: err.message });
  }
};


/**
 * ADMIN VIEW CHAT ROOM
 * Loads messages + user profile for the admin
 */
exports.showAdminRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    // ⭐ Load chat messages
    const messages = await SupportMessage
      .find({ roomId })
      .sort({ createdAt: 1 })
      .lean();

    // ⭐ Load real user details for display
    const user = await User.findById(roomId).lean().catch(() => null);

    res.render("admin/supportRoom", {
      roomId,
      messages,
      user: user || { name: "Unknown User", email: "N/A" }
    });

  } catch (err) {
    console.log("AdminRoom Error:", err);
    res.render("error", { error: err.message });
  }
};
