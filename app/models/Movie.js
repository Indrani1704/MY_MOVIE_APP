const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    genre: String,
    language: String,
    duration: String,
    director: String,
    cast: [String],
    releaseDate: Date,
    poster: String,
    showDates: [String],   // multiple show dates
    showTimings: [String], // multiple show times
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
