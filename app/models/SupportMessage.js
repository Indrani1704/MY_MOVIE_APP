// app/models/SupportMessage.js
const mongoose = require("mongoose");

const supportMsgSchema = new mongoose.Schema({
  roomId: { type: String, required: true },       // e.g. userId
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // the user who owns the room
  sender: { type: String, enum: ["user", "admin"], required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model("SupportMessage", supportMsgSchema);
