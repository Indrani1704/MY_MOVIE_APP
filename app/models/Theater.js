const mongoose = require("mongoose");

const theaterSchema = new mongoose.Schema({
  name: String,
  location: String,
  screens: { type: Number, default: 1 },
  movies: [
    {
      movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie" },
      screen: String,
      shows: [
        {
          date: String, // "2025-11-15"
          timings: [String], // ["2:00 PM", "7:00 PM"]
          availableSeats: { type: Number, default: 100 }
        },
      ],
    },
  ],
  seatLayout: {
    rows: { type: Number, default: 8 },
    cols: { type: Number, default: 14 },
    classes: [
      {
        name: String, // Classic, Prime, Royal
        price: Number,
        rows: [String], // e.g. ["A","B","C"]
      },
    ],
  },
}, { timestamps: true });

module.exports = mongoose.model("Theater", theaterSchema);
