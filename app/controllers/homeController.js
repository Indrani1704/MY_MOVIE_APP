const Movie = require("../models/Movie");
const Theater = require("../models/Theater");
const Event = require("../models/Event");

exports.homepage = async (req, res) => {
  try {
    const movies = await Movie.find().limit(8);
    const theaters = await Theater.find().limit(6);
    const events = await Event.find({ category: "Event" }).limit(8);
    const plays = await Event.find({ category: "Play" }).limit(8);
    const sports = await Event.find({ category: "Sport" }).limit(8);

    res.render("index", 
      { movies, theaters, events, plays, sports });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
