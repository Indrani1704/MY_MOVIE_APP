const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema({
  category: { type: String, enum: ["Gold", "Silver", "VIP"], required: true },
  price: { type: Number, required: true },
  totalSeats: { type: Number, default: 100 },
  availableSeats: { type: Number, default: 100 },
});

const sportSchema = new mongoose.Schema(
  {
    sports: { type: String, required: true, trim: true },
    venue: { type: String, required: true },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    poster: { type: String },
    description: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// 👇 Explicitly bind to your "sports" collection
module.exports = mongoose.model("Sport", sportSchema, "sports");
