const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema({
  category: { type: String, enum: ["Gold", "Silver", "VIP"], required: true },
  price: { type: Number, required: true },
  totalSeats: { type: Number, default: 100 },
  availableSeats: { type: Number, default: 100 },
});

const playSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "Play" },
    location: { type: String, required: true },
    venue: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    description: { type: String, trim: true },
    poster: { type: String },
    seats: { type: [seatSchema], default: [] },
    director: { type: String },
    language: { type: String, default: "English" },
    genre: { type: String, default: "Drama" },
    price: { type: Number, default: 300 },
    isFeatured: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

playSchema.index({ title: "text", location: "text", venue: "text" });

module.exports = mongoose.model("Play", playSchema, "events"); // ✅ use the events collection
