// controllers/theaterController.js
const Theater = require("../models/Theater");
const Movie = require("../models/Movie");

// 🎭 List all theaters
exports.listTheaters = async (req, res) => {
  try {
    const theaters = await Theater.find().populate("movies.movie");
    res.render("theaters/list", { theaters });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 🏢 Show Add Theater form
exports.showAddTheater = (req, res) => {
  res.render("theaters/add");
};

// 🏢 Add new theater
exports.addTheater = async (req, res) => {
  try {
    const { name, location, screens } = req.body;

    await Theater.create({
      name,
      location,
      screens: screens || 1,
    });

    res.redirect("/theaters");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 🎭 Show Assign Movie page (✅ the missing function)
exports.showAssignMovie = async (req, res) => {
  try {
    const theaters = await Theater.find();
    const movies = await Movie.find();
    res.render("theaters/assign", { theaters, movies });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 🎞 Assign movie → theater → multiple dates/times
exports.assignMovie = async (req, res) => {
  try {
    const { theaterId, movieId, screen, showDates, showTimings, availableSeats } = req.body;

    const parsedDates = showDates.split(",").map((d) => d.trim());
    const parsedTimings = showTimings.split(",").map((t) => t.trim());

    const theater = await Theater.findById(theaterId);

    // Find existing entry for this movie
    let movieEntry = theater.movies.find(
      (m) => m.movie.toString() === movieId.toString()
    );

    if (!movieEntry) {
      // 🆕 Create new movie assignment
      movieEntry = {
        movie: movieId,
        screen,
        shows: parsedDates.map((date) => ({
          date,
          timings: parsedTimings,
          availableSeats: Number(availableSeats) || 100,
        })),
      };
      theater.movies.push(movieEntry);
    } else {
      // 🧩 Merge new shows into existing schedule
      parsedDates.forEach((date) => {
        const existingShow = movieEntry.shows.find((s) => s.date === date);
        if (existingShow) {
          existingShow.timings = Array.from(new Set([...existingShow.timings, ...parsedTimings]));
        } else {
          movieEntry.shows.push({
            date,
            timings: parsedTimings,
            availableSeats: Number(availableSeats) || 100,
          });
        }
      });
    }

    await theater.save();
    res.redirect("/theaters");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ✏️ Show edit page
exports.showEditAssignedMovie = async (req, res) => {
  try {
    const { theaterId, movieId } = req.params;
    const theater = await Theater.findById(theaterId).populate("movies.movie");
    const movies = await Movie.find();

    if (!theater) throw new Error("Theater not found");

    const assigned = theater.movies.find(
      (m) => m.movie._id.toString() === movieId
    );
    if (!assigned) throw new Error("Movie not assigned to this theater");

    res.render("theaters/editAssign", { theater, assigned, movies });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 💾 Update assigned movie
exports.updateAssignedMovie = async (req, res) => {
  try {
    const { theaterId, movieId } = req.params;
    const { showDates, showTimings } = req.body;

    const theater = await Theater.findById(theaterId);
    if (!theater) throw new Error("Theater not found");

    const assigned = theater.movies.find(
      (m) => m.movie.toString() === movieId
    );
    if (!assigned) throw new Error("Assigned movie not found");

    const dates = showDates.split(",").map((d) => d.trim());
    const timings = showTimings.split(",").map((t) => t.trim());

    assigned.shows = dates.map((date) => ({ date, timings }));
    await theater.save();

    res.redirect("/theaters");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
// 🪑 Get seat layout for specific theater-date-time
exports.getLayoutForTheater = async (req, res) => {
  try {
    const { movie, showDate, showTiming } = req.query;
    const theater = await Theater.findById(req.params.id);

    if (!theater || !theater.seatLayout) {
      return res.json({ success: false, message: "Seat layout not configured for this theater." });
    }

    // Find bookings for this combination
    const bookings = await Booking.find({
      theater: theater._id,
      movie: movie,
      showDate,
      showTiming,
      status: "Booked",
    });

    const bookedSeats = bookings.flatMap(b => b.seats);

    const ejs = require("ejs");
    const path = require("path");

    const html = await ejs.renderFile(
      path.join(__dirname, "../../views/partials/seatLayout.ejs"),
      { layout: theater.seatLayout, bookedSeats }
    );

    res.json({ success: true, html });
  } catch (err) {
    console.error("Seat layout error:", err);
    res.json({ success: false, message: err.message });
  }
};
