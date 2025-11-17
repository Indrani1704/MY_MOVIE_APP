const mongoose = require("mongoose");

const auditoriumSchema = new mongoose.Schema(
  {
    name: String,
    location: String,
    capacity: Number,
    seatLayout: {
      rows: { type: Number, default: 8 },
      cols: { type: Number, default: 12 },
      classes: [
        {
          name: String,
          price: Number,
          rows: [String],
        },
      ],
    },
    plays: [
      {
        play: { type: mongoose.Schema.Types.ObjectId, ref: "Play" },
        shows: [
          {
            date: String,
            timings: [String],
            availableSeats: Number,
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Auditorium", auditoriumSchema);
