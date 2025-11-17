const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie" },
  play: { type: mongoose.Schema.Types.ObjectId, ref: "Event" }, // ✅ Added this
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
  sport: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
  theater: { type: mongoose.Schema.Types.ObjectId, ref: "Theater" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  seats: [String],
  tickets: Number,
  totalAmount: Number,
  showDate: String,
  showTiming: String,
  category: String, // 'movie' | 'play' | 'event' | 'sport'
  status: { type: String, default: "Booked" },
});

module.exports = mongoose.model("Booking", bookingSchema);
