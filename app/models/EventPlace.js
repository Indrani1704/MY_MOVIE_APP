const mongoose = require("mongoose");

const eventPlaceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  capacity: { type: Number, required: true },
  events: [{ type: mongoose.Schema.Types.ObjectId, ref: "Event" }],
}, { timestamps: true });

// ✅ Prevent OverwriteModelError
module.exports = mongoose.models.EventPlace || mongoose.model("EventPlace", eventPlaceSchema);
