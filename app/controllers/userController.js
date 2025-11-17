const User = require("../models/User");

// Show profile page
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.render("users/profile", { user });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, profilePic } = req.body;
    await User.findByIdAndUpdate(req.user._id, { name, profilePic });
    res.redirect("/users/profile");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
