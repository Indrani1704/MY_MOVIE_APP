const mongoose = require("mongoose");

const stadiumSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    capacity: { type: Number, required: true },
    sports: [{ type: mongoose.Schema.Types.ObjectId, ref: "Sport" }],
  },
  { timestamps: true }
);

// 👇 IMPORTANT: force collection name to match your DB
module.exports = mongoose.model("Stadium", stadiumSchema, "stadia");
