const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true, enum: ["User", "Admin"], unique: true },
});

module.exports = mongoose.model("Role", roleSchema);
