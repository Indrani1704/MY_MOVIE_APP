const mongoose = require("mongoose");

// 🎟️ Seat Categories Schema
const seatSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ["Gold", "Silver", "VIP"],
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  totalSeats: {
    type: Number,
    default: 100,
  },
  availableSeats: {
    type: Number,
    default: 100,
  },
});

// 🎭 Event / Play / Sport Schema
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Type of listing (Event / Play / Sport)
    category: {
      type: String,
      enum: ["Event", "Play", "Sport"],
      required: true,
    },

    // 📍 Location details
    location: {
      type: String,
      required: true,
      trim: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },

    // 🗓️ Date & Time
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,
      required: true,
      trim: true,
    },

    // 📝 Extra info
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    // 📸 Poster Image
    poster: {
      type: String, // stored as URL or path via multer
    },

    // 💺 Seating
    seats: {
      type: [seatSchema],
      default: [
        { category: "Gold", price: 500, totalSeats: 100, availableSeats: 100 },
        { category: "Silver", price: 300, totalSeats: 100, availableSeats: 100 },
        { category: "VIP", price: 1000, totalSeats: 50, availableSeats: 50 },
      ],
    },

    // 👨‍💼 Optional Reference: Admin who created this event
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // 📊 Status flags
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster search & filter
eventSchema.index({ title: "text", location: "text", venue: "text", category: 1 });

module.exports = mongoose.model("Event", eventSchema);
